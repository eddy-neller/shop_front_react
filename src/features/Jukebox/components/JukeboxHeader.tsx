import { useTranslation } from "react-i18next";
import CategoryModuleHeader from "@/components/category/CategoryModuleHeader";
import Equalizer from "@/features/Jukebox/components/Equalizer";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";

interface JukeboxHeaderProps {
  // Catégories racines, pour les chiffres ; absentes tant qu'elles chargent.
  readonly categories?: readonly JukeboxCategorySummary[];
  // L'égaliseur de la pastille s'anime pendant la lecture.
  readonly playing: boolean;
}

// En-tête du jukebox : titre, accroche et chiffres clés.
export default function JukeboxHeader({
  categories,
  playing,
}: JukeboxHeaderProps) {
  const { t } = useTranslation("jukebox");
  // Les racines couvrent tout l'arbre : leurs branches font tout le jukebox.
  const songTotal =
    categories?.reduce((sum, category) => sum + category.nbSongTotal, 0) ?? 0;

  const stats = categories
    ? [
        {
          key: "categories",
          value: categories.length,
          label: t("stats.categories", { count: categories.length }),
        },
        {
          key: "songs",
          value: songTotal,
          label: t("stats.songs", { count: songTotal }),
        },
      ]
    : [];

  return (
    <CategoryModuleHeader
      icon={<Equalizer playing={playing} className="h-3 text-primary" />}
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      statsLabel={t("stats.label")}
      stats={stats}
    />
  );
}
