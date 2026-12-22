import { Images } from "lucide-react";
import { useTranslation } from "react-i18next";
import CategoryModuleHeader from "@/components/category/CategoryModuleHeader";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";

interface GalleryHeaderProps {
  // Catégories racines, pour les chiffres ; absentes tant qu'elles chargent.
  readonly categories?: readonly GalleryCategorySummary[];
}

// En-tête de la galerie : titre, accroche et chiffres clés.
export default function GalleryHeader({ categories }: GalleryHeaderProps) {
  const { t } = useTranslation("gallery");
  // Les racines couvrent tout l'arbre : leurs branches font toute la galerie.
  const imageTotal =
    categories?.reduce((sum, category) => sum + category.nbImageTotal, 0) ?? 0;

  const stats = categories
    ? [
        {
          key: "categories",
          value: categories.length,
          label: t("stats.categories", { count: categories.length }),
        },
        {
          key: "images",
          value: imageTotal,
          label: t("stats.images", { count: imageTotal }),
        },
      ]
    : [];

  return (
    <CategoryModuleHeader
      icon={<Images className="size-3.5 text-primary" aria-hidden="true" />}
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      statsLabel={t("stats.label")}
      stats={stats}
    />
  );
}
