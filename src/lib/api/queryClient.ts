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

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: shouldRetryQuery } },
  });
