import { jwtDecode } from "jwt-decode";
import type { AuthUser } from "@/features/User/types/user";
import { isRecord } from "@/lib/utils/typeGuards";

// Clé reprise de react-auth-kit : une session ouverte avant la migration reste
// valide, et le jeton reste là où httpClient le lit.
export const AUTH_STORAGE_KEY = "_auth_en_develop";
// Écrites seulement par react-auth-kit : effacées avec la session.
const LEGACY_KEYS = [`${AUTH_STORAGE_KEY}_type`, `${AUTH_STORAGE_KEY}_state`];

export interface AuthSession {
  token: string;
  user: AuthUser;
  // Expiration du JWT, en millisecondes.
  expiresAt: number;
}

type Listener = () => void;

const listeners = new Set<Listener>();

const notify = () => listeners.forEach((listener) => listener());

export const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY)?.trim() || null;
  } catch {
    return null;
  }
};

const decodeSession = (token: string): AuthSession | null => {
  try {
    const payload: unknown = jwtDecode(token);
    if (!isRecord(payload)) return null;

    const { sub, roles, exp } = payload;
    if (
      typeof sub !== "string" ||
      typeof exp !== "number" ||
      !Array.isArray(roles) ||
      !roles.every((role) => typeof role === "string")
    ) {
      return null;
    }

    return { token, user: { id: sub, roles }, expiresAt: exp * 1000 };
  } catch {
    return null;
  }
};

// Un même jeton donne toujours le même objet : useSyncExternalStore compare
// les instantanés par référence.
let cache: { token: string | null; session: AuthSession | null } = {
  token: null,
  session: null,
};

/** Session stockée, expirée ou non ; null sans jeton lisible. */
export const getStoredSession = (): AuthSession | null => {
  const token = getAuthToken();
  if (token !== cache.token) {
    cache = { token, session: token ? decodeSession(token) : null };
  }
  return cache.session;
};

/** Session en cours, ou null si elle est absente ou expirée. */
export const getSession = (): AuthSession | null => {
  const session = getStoredSession();
  return session && session.expiresAt > Date.now() ? session : null;
};

export const subscribe = (listener: Listener) => {
  // Une connexion ou une déconnexion dans un autre onglet arrive par `storage`.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === AUTH_STORAGE_KEY) listener();
  };

  listeners.add(listener);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

/** Ouvre la session ; false si le jeton est illisible ou le stockage refusé. */
export const signIn = (token: string): boolean => {
  if (!decodeSession(token)) return false;

  try {
    localStorage.setItem(AUTH_STORAGE_KEY, token);
  } catch {
    return false;
  }

  notify();
  return true;
};

export const signOut = () => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // stockage indisponible : rien à effacer
  }

  notify();
};

/** Au démarrage, oublie un jeton expiré ou illisible, sans message. */
export const clearExpiredSession = () => {
  if (getAuthToken() && !getSession()) signOut();
};
