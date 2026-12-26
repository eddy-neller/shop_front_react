import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { login } from "@/features/Auth/lib/api/auth";
import type { LoginCredentials } from "@/features/Auth/types/auth";
import { readRequestedPath } from "@/features/Auth/utils/requestedPath";
import { signIn } from "@/lib/auth/authSession";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

// Refus propres à la connexion (statuts de service_identity) ; les autres
// erreurs (429 de la passerelle, 5xx, réseau) passent par handleAxiosError.
// La valeur est la clé des textes, sous `login.errors`.
const LOGIN_REFUSALS: Record<number, string> = {
  401: "credentials",
  403: "notActivated",
  423: "locked",
};

export const useLogin = () => {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const location = useLocation();

  const mutation = useMutation({
    mutationFn: (data: LoginCredentials) => login(data),
    onSuccess: (response) => {
      const sessionFailed = () =>
        toast.error(t("login.errors.session.title"), {
          description: t("login.errors.session.description"),
        });

      // Les droits suivent la session (AbilityProvider), les fins de session
      // subies sont écoutées par MainLayout.
      const target = readRequestedPath(location.state) ?? "/user";

      // Ni `throw` ni `??` dans le `try` : le React Compiler ne sait pas les
      // compiler et laisserait ce hook sans mémoïsation.
      try {
        // Jeton illisible ou stockage refusé : pas de session.
        if (!signIn(response.accessToken)) {
          sessionFailed();
          return;
        }

        navigate(target, { replace: true });
      } catch {
        sessionFailed();
      }
    },
    onError: (error) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      const refusal = status ? LOGIN_REFUSALS[status] : undefined;

      if (refusal) {
        toast.error(t(`login.errors.${refusal}.title`), {
          description: t(`login.errors.${refusal}.description`),
        });
        return;
      }

      handleAxiosError(error, undefined, true, t("login.errors.generic"));
    },
  });

  return {
    login: mutation.mutate,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
  };
};
