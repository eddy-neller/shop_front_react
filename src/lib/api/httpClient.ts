import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { ERROR_CODES } from "@/lib/utils/errorCodes";
import { getErrorMessage } from "@/lib/utils/apiErrorPayload";
import { getAuthToken, signOut } from "@/lib/auth/authSession";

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

const handleLogout = (reason?: string): void => {
  window.dispatchEvent(
    new CustomEvent("auth:logout", {
      detail: { reason },
    })
  );
};

// 401 sans code connu : la session est fermée sans message, et l'interface
// suit (redirection depuis une page réservée).
const handleAuthError = (): void => {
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

    const status = error?.response?.status;
    const url = error?.config?.url;
    const errorCode = getErrorMessage(error?.response?.data);

    const isLoginEndpoint = url === "/login" || url?.endsWith("/login");
    const isLogoutEndpoint =
      url === "/token/invalidate" || url?.endsWith("/token/invalidate");

    if (status === 401 && !isLoginEndpoint && !isLogoutEndpoint) {
      if (errorCode) {
        switch (errorCode) {
          case ERROR_CODES.JWT.EXPIRED_TOKEN:
            handleLogout("expired");
            break;
          case ERROR_CODES.JWT.INVALID_TOKEN:
            handleLogout("invalid");
            break;
          case ERROR_CODES.JWT.MISSING_TOKEN:
            handleLogout("missing");
            break;
          default:
            handleAuthError();
            break;
        }
      } else {
        handleAuthError();
      }
    } else if (!error.response) {
      handleLogout("others");
    }

    return Promise.reject(error);
  }
);

export default httpClient;
