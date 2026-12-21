import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { login } from "@/features/Auth/lib/api/auth";
import type { LoginCredentials } from "@/features/Auth/types/auth";
import { readRequestedPath } from "@/features/Auth/utils/requestedPath";
import { signIn } from "@/lib/auth/authSession";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

// Refus propres à la connexion (statuts de service_identity) ; les autres
// erreurs (429 de la passerelle, 5xx, réseau) passent par handleAxiosError.
const LOGIN_REFUSALS: Record<number, { title: string; description: string }> = {
  401: {
    title: "Identifiants invalides",
    description: "Vérifiez votre email et votre mot de passe.",
  },
  403: {
    title: "Compte non activé",
    description:
      "Activez votre compte avec le lien reçu par email avant de vous connecter.",
  },
  423: {
    title: "Compte verrouillé",
    description:
      "Votre compte est temporairement verrouillé. Réessayez plus tard.",
  },
};

export const useLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const mutation = useMutation({
    mutationFn: (data: LoginCredentials) => login(data),
    onSuccess: (response) => {
      const sessionFailed = () =>
        toast.error("Connexion impossible", {
          description:
            "Une erreur est survenue lors de la création de la session.",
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
        toast.error(refusal.title, { description: refusal.description });
        return;
      }

      handleAxiosError(error, undefined, true, "Connexion impossible");
    },
  });

  return {
    login: mutation.mutate,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
  };
};
