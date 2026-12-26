import { useQuery } from "@tanstack/react-query";
import { checkPasswordResetToken } from "@/features/Auth/lib/api/auth";
import { authKeys } from "@/lib/utils/queryKeys";

// Vérifie le jeton d'un lien de réinitialisation. Une requête malgré le POST :
// l'API le lit sans le consommer.
export const usePasswordResetToken = (token: string) =>
  useQuery({
    queryKey: authKeys.passwordResetToken(token),
    queryFn: async () => {
      await checkPasswordResetToken({ token });
      // Une requête doit rendre une valeur ; un jeton refusé la fait échouer.
      return true;
    },
    enabled: !!token.trim(),
    // Une seule vérification par visite : relancée au retour sur l'onglet ou au
    // changement de langue, elle pourrait retirer le formulaire en pleine saisie.
    staleTime: "static",
    // Oubliée en quittant la page : le jeton a pu servir entre-temps.
    gcTime: 0,
  });
