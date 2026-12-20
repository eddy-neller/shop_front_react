import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { login } from "@/features/Auth/lib/api/auth";
import type { LoginCredentials } from "@/features/Auth/types/auth";
import { setupAuthLogoutListener } from "@/features/Auth/utils/authEventListener";
import { useLogout } from "@/features/Auth/hooks/useLogout";
import { readRequestedPath } from "@/features/Auth/utils/requestedPath";
import { signIn } from "@/lib/auth/authSession";

export const useLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearAndRedirect } = useLogout();

  const mutation = useMutation({
    mutationFn: (data: LoginCredentials) => login(data),
    onSuccess: (response) => {
      try {
        // Jeton illisible ou stockage refusé : pas de session.
        if (!signIn(response.accessToken)) {
          throw new Error("signIn returned false (no session stored)");
        }

        // Les droits suivent la session (AbilityProvider).
        setupAuthLogoutListener(clearAndRedirect);

        navigate(readRequestedPath(location.state) ?? "/user", {
          replace: true,
        });
      } catch {
        toast.error("Connexion impossible", {
          description:
            "Une erreur est survenue lors de la création de la session.",
        });
      }
    },
    onError: () => {
      toast.error("Identifiants invalides", {
        description: "Vérifiez votre email et votre mot de passe.",
      });
    },
  });

  return {
    login: mutation.mutate,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
  };
};
