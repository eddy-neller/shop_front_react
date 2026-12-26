import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  cartKeys,
  contactKeys,
  mailboxKeys,
  memberKeys,
  newsKeys,
  partnerKeys,
  shopKeys,
  surveyKeys,
  userKeys,
} from "@/lib/utils/queryKeys";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { signOut } from "@/lib/auth/authSession";

// Fin de session subie : jeton expiré ou refusé par l'API.
// Ses textes sont dans `common` : une session peut finir sur n'importe quelle
// page, où le namespace `auth` n'est pas forcément chargé.
const LOGOUT_REASONS = ["expired", "invalid"];

export const useLogout = () => {
  const { t } = useTranslation("common");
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
      queryClient.removeQueries({ queryKey: newsKeys.all });
      queryClient.removeQueries({ queryKey: contactKeys.all });
      queryClient.removeQueries({ queryKey: mailboxKeys.all });
      signOut();

      // Raison posée par httpClient ou MainLayout ; une fermeture voulue
      // (bouton de déconnexion) n'en a pas et reste silencieuse.
      if (reason && LOGOUT_REASONS.includes(reason)) {
        toast.warning(t(`session.${reason}.title`), {
          description: t(`session.${reason}.description`),
        });
      }

      navigate("/login", { replace: true });
    },
    [navigate, queryClient, t]
  );

  const logout = useCallback(() => {
    clearAndRedirect();
  }, [clearAndRedirect]);

  return { logout, clearAndRedirect };
};
