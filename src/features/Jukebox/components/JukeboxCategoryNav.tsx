import { useTranslation } from "react-i18next";
import CategoryNav from "@/components/category/CategoryNav";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";

interface JukeboxCategoryNavProps {
  readonly categories: readonly JukeboxCategorySummary[];
  // Catégorie racine ouverte (celle de la catégorie choisie), ou null sur
  // l'accueil du jukebox.
  readonly activeId: string | null;
}

// Catégories racines en pastilles, précédées d'un retour à l'accueil.
export default function JukeboxCategoryNav({
  categories,
  activeId,
}: JukeboxCategoryNavProps) {
  const { t } = useTranslation("jukebox");

  return (
    <CategoryNav
      label={t("nav.label")}
      allLabel={t("nav.all")}
      activeId={activeId}
      items={categories.map((category) => ({
        id: category.id,
        title: category.title,
        count: category.nbSongTotal,
        countLabel: t("category.songCount", { count: category.nbSongTotal }),
      }))}
    />
  );
}
