import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

// Comme le défaut de TanStack Query : après le premier échec, trois essais
// espacés de 1, 2 et 4 s.
const MAX_RETRIES = 3;

// Seule une panne passagère mérite un nouvel essai : réseau coupé (pas de
// réponse) ou erreur du serveur (5xx). Un refus de l'API (401, 403, 404, 429…)
// se répéterait, et ferait attendre le visiteur 7 s devant un spinner.
export const shouldRetryQuery = (
  failureCount: number,
  error: unknown
): boolean => {
  if (failureCount >= MAX_RETRIES || !isAxiosError(error)) return false;

  const status = error.response?.status;
  return status === undefined || status >= 500;
};

// Revenir sur une page dans les 30 s réaffiche ses données sans rappeler l'API
// (0 par défaut : une requête à chaque montage et à chaque retour sur l'onglet).
// Une mutation doit donc invalider ce qu'elle change : le prochain montage ne
// le relira plus de lui-même. Ce que d'autres membres changent et qu'un
// compteur annonce (messagerie, contacts) ou qui doit être exact (panier)
// remet `staleTime: 0` dans son hook.
export const DEFAULT_STALE_TIME = 30_000;

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetryQuery, staleTime: DEFAULT_STALE_TIME },
    },
  });
