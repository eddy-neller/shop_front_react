/**
 * Gestion centralisée de l'event listener pour les déconnexions automatiques
 * L'event listener est créé lors de la connexion et supprimé lors de la déconnexion
 */

import { readStringField } from "@/lib/utils/typeGuards";

type LogoutHandler = (reason?: string) => void;

let eventListener: ((event: Event) => void) | null = null;
let isListenerActive = false;

/**
 * Crée l'event listener pour écouter les événements auth:logout
 * @param handler - Fonction à appeler lors de la réception de l'événement
 */
export const setupAuthLogoutListener = (handler: LogoutHandler): void => {
  // Éviter les doublons
  if (isListenerActive) {
    return;
  }

  const onAuthLogout = (event: Event) => {
    // `detail` n'est pas typé : on ne lit `reason` que s'il s'agit d'une chaîne
    const reason =
      event instanceof CustomEvent
        ? readStringField(event.detail, "reason")
        : undefined;
    handler(reason);
  };

  window.addEventListener("auth:logout", onAuthLogout);
  eventListener = onAuthLogout;
  isListenerActive = true;
};

/**
 * Supprime l'event listener pour les événements auth:logout
 */
export const removeAuthLogoutListener = (): void => {
  if (eventListener && isListenerActive) {
    window.removeEventListener("auth:logout", eventListener);
    eventListener = null;
    isListenerActive = false;
  }
};

/**
 * Vérifie si l'event listener est actif
 */
export const isAuthLogoutListenerActive = (): boolean => {
  return isListenerActive;
};
