import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  cartKeys,
  contactKeys,
  galleryKeys,
  jukeboxKeys,
  mailboxKeys,
  memberKeys,
  newsKeys,
  partnerKeys,
  shopKeys,
  surveyKeys,
  userKeys,
} from "@/lib/utils/queryKeys";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { signOut } from "@/lib/auth/authSession";

// Fin de session subie : jeton expiré ou refusé par l'API.
const LOGOUT_MESSAGES: Record<string, { title: string; description: string }> =
  {
    expired: {
      title: "Session expirée",
      description: "Votre session a expiré. Veuillez vous reconnecter.",
    },
    invalid: {
      title: "Session invalide",
      description:
        "Votre session n'est plus valide. Veuillez vous reconnecter.",
    },
  };

export const useLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const clearAndRedirect = useCallback(
    (reason?: string) => {
      queryClient.removeQueries({ queryKey: userKeys.all });
      queryClient.removeQueries({ queryKey: memberKeys.all });
      queryClient.removeQueries({ queryKey: cartKeys.all });
      queryClient.removeQueries({ queryKey: shopKeys.all });
      queryClient.removeQueries({ queryKey: partnerKeys.all });
      queryClient.removeQueries({ queryKey: surveyKeys.all });
      queryClient.removeQueries({ queryKey: galleryKeys.all });
      queryClient.removeQueries({ queryKey: jukeboxKeys.all });
      queryClient.removeQueries({ queryKey: newsKeys.all });
      queryClient.removeQueries({ queryKey: contactKeys.all });
      queryClient.removeQueries({ queryKey: mailboxKeys.all });
      signOut();

      // Raison posée par httpClient ou MainLayout ; une fermeture voulue
      // (bouton de déconnexion) n'en a pas et reste silencieuse.
      const message = reason ? LOGOUT_MESSAGES[reason] : undefined;
      if (message) {
        toast.warning(message.title, { description: message.description });
      }

      navigate("/login", { replace: true });
    },
    [navigate, queryClient]
  );

  const logout = useCallback(() => {
    clearAndRedirect();
  }, [clearAndRedirect]);

  return { logout, clearAndRedirect };
};
