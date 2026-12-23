import { useNavigation } from "react-router";
import { useTranslation } from "react-i18next";

// Trait en haut de l'écran pendant qu'une page se télécharge : l'ancienne reste
// affichée, et sans lui rien ne dirait que le clic a été pris en compte.
//
// La durée est inconnue : le trait avance de moins en moins vite vers 90 % et
// disparaît quand la page est là. `delay-200` le garde à zéro au début, une page
// rapide ne le montre donc pas. Couleur fixe : l'en-tête est sombre dans les
// deux thèmes.
export default function NavigationProgress() {
  const { state } = useNavigation();
  const { t } = useTranslation("common");

  if (state === "idle") return null;

  return (
    <div
      role="progressbar"
      aria-label={t("spinner.loading")}
      className="pointer-events-none fixed inset-x-0 top-0 z-60 h-0.75 origin-left scale-x-90 bg-sky-400 transition-transform delay-200 duration-[8s] ease-out starting:scale-x-0"
    />
  );
}
