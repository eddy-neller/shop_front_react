import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  getAuthToken,
  getStoredSession,
  signOut,
} from "@/lib/auth/authSession";

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

if (!API_BASE_URL) {
  console.error(
    "⚠️ VITE_API_URL n'est pas définie. Veuillez configurer cette variable dans votre fichier .env"
  );
}

// Le jeton ne part que vers l'API : une URL absolue vers un autre hôte (CDN,
// service tiers) passée par httpClient ne doit pas le recevoir.
const isApiRequest = (config: InternalAxiosRequestConfig): boolean => {
  try {
    const origin = window.location.origin;
    const api = new URL(API_BASE_URL || "/", origin);
    const target = new URL(axios.getUri(config), origin);
    const apiPath = api.pathname.replace(/\/$/, "");

    return (
      target.origin === api.origin &&
      (target.pathname === apiPath || target.pathname.startsWith(`${apiPath}/`))
    );
  } catch {
    return false;
  }
};

const getAcceptLanguage = (): string => {
  try {
    const stored =
      localStorage.getItem("i18nextLng") || localStorage.getItem("locale");
    if (stored) {
      const lang = stored.split("-")[0].toLowerCase();
      return lang === "fr" ? "fr" : "en";
    }

    const browserLang = navigator.language || "en";
    const langCode = browserLang.split("-")[0].toLowerCase();

    return langCode === "fr" ? "fr" : "en";
  } catch {
    return "en";
  }
};

// Le back ne dit pas pourquoi il refuse un jeton (seulement un message de
// LexikJWT) : la raison se déduit du jeton envoyé. Marge d'horloge : un jeton
// à moins de 30 s de son exp est tenu pour expiré.
const EXPIRY_LEEWAY_MS = 30_000;

const sentToken = (error: AxiosError): string | null => {
  const header = error.config?.headers?.Authorization;
  return typeof header === "string" && header.startsWith("Bearer ")
    ? header.slice("Bearer ".length)
    : null;
};

// Un 401 ne ferme la session que s'il vise le jeton encore en place : une
// requête partie sans jeton, ou avec celui d'une session déjà remplacée
// (autre onglet, autre compte), ne dit rien de la session courante.
const endSessionOn401 = (error: AxiosError): void => {
  const token = sentToken(error);
  if (!token || token !== getAuthToken()) return;

  const session = getStoredSession();
  const expired =
    !session || session.expiresAt - EXPIRY_LEEWAY_MS <= Date.now();

  // L'écouteur (MainLayout) purge le cache, prévient et redirige ;
  // signOut() ensuite au cas où aucun écouteur ne serait monté.
  window.dispatchEvent(
    new CustomEvent("auth:logout", {
      detail: { reason: expired ? "expired" : "invalid" },
    })
  );
  signOut();
};

const httpClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "Accept-Language": getAcceptLanguage(),
  },
});

httpClient.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token && isApiRequest(config)) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.headers) {
      config.headers["Accept-Language"] = getAcceptLanguage();
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Une annulation (démontage, StrictMode) n'est pas une perte de session.
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    // Une erreur réseau ne dit rien de la session : elle reste ouverte.
    const isLoginEndpoint = error.config?.url?.endsWith("/login") ?? false;
    if (error.response?.status === 401 && !isLoginEndpoint) {
      endSessionOn401(error);
    }

    return Promise.reject(error);
  }
);

export default httpClient;
