import { useTranslation } from "react-i18next";
import { tileGridClassName } from "@/features/Jukebox/utils/tileGrid";

interface JukeboxSkeletonProps {
  // Nombre de pochettes fantômes.
  readonly tiles?: number;
  // Même grille que les sous-catégories.
  readonly compact?: boolean;
}

// Emplacement des pochettes pendant le chargement, à la place d'un spinner.
export default function JukeboxSkeleton({
  tiles = 8,
  compact = false,
}: JukeboxSkeletonProps) {
  const { t } = useTranslation("jukebox");

  return (
    <div role="status" className={tileGridClassName(compact)}>
      <span className="sr-only">{t("loading")}</span>
      {Array.from({ length: tiles }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="aspect-square animate-pulse rounded-2xl bg-muted"
        />
      ))}
    </div>
  );
}
