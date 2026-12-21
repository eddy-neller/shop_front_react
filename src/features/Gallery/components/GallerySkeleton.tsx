import { useTranslation } from "react-i18next";
import { tileGridClassName } from "@/features/Gallery/utils/tileGrid";

interface GallerySkeletonProps {
  // Nombre de tuiles fantômes.
  readonly tiles?: number;
  // Même grille que les sous-catégories.
  readonly compact?: boolean;
}

// Emplacement des tuiles pendant le chargement, à la place d'un spinner.
export default function GallerySkeleton({
  tiles = 6,
  compact = false,
}: GallerySkeletonProps) {
  const { t } = useTranslation("gallery");

  return (
    <div role="status" className={tileGridClassName(compact)}>
      <span className="sr-only">{t("loading")}</span>
      {Array.from({ length: tiles }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="aspect-4/3 animate-pulse rounded-2xl bg-muted"
        />
      ))}
    </div>
  );
}
