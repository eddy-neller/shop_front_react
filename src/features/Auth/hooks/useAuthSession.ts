import { useSyncExternalStore } from "react";
import { getSession, subscribe } from "@/lib/auth/authSession";
import type { AuthUser } from "@/features/User/types/user";

// Session en cours, null si absente ou expirée. Se met à jour à la connexion,
// à la déconnexion et quand un autre onglet change la session.
export const useAuthSession = () => useSyncExternalStore(subscribe, getSession);

export const useIsAuthenticated = (): boolean => useAuthSession() !== null;

export const useAuthUser = (): AuthUser | null =>
  useAuthSession()?.user ?? null;
