import type { MouseEvent } from "react";
import { useTranslation } from "react-i18next";

interface SkipLinkProps {
  // `id` d'un élément focalisable (`tabIndex={-1}`).
  targetId: string;
}

// Premier arrêt du clavier, visible seulement quand il a le focus : il évite de
// parcourir tout l'en-tête à chaque page.
export default function SkipLink({ targetId }: SkipLinkProps) {
  const { t } = useTranslation("navbar");

  // Le focus est déplacé ici plutôt que par l'ancre : `#content` dans l'adresse
  // passerait par le routeur, et le forum y lit le message à montrer.
  const moveFocus = (event: MouseEvent) => {
    event.preventDefault();
    document.getElementById(targetId)?.focus();
  };

  return (
    <a
      href={`#${targetId}`}
      onClick={moveFocus}
      className="sr-only rounded-md bg-primary font-medium text-primary-foreground shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:px-4 focus:py-2"
    >
      {t("skipToContent")}
    </a>
  );
}
