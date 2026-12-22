import { useTranslation } from "react-i18next";
import CategoryNav from "@/components/category/CategoryNav";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";

interface GalleryCategoryNavProps {
  readonly categories: readonly GalleryCategorySummary[];
  // Catégorie racine ouverte (celle de la catégorie choisie), ou null sur
  // l'accueil de la galerie.
  readonly activeId: string | null;
}

// Catégories racines en pastilles, précédées d'un retour à l'accueil.
export default function GalleryCategoryNav({
  categories,
  activeId,
}: GalleryCategoryNavProps) {
  const { t } = useTranslation("gallery");

  return (
    <CategoryNav
      label={t("nav.label")}
      allLabel={t("nav.all")}
      activeId={activeId}
      items={categories.map((category) => ({
        id: category.id,
        title: category.title,
        count: category.nbImageTotal,
        countLabel: t("category.imageCount", { count: category.nbImageTotal }),
      }))}
    />
  );
}
