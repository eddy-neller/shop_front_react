import { useTranslation } from "react-i18next";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import GalleryCategoryGrid from "@/features/Gallery/components/GalleryCategoryGrid";
import GallerySection from "@/features/Gallery/components/GallerySection";
import GallerySkeleton from "@/features/Gallery/components/GallerySkeleton";
import { useSubcategories } from "@/features/Gallery/hooks/useGallery";

interface GallerySubcategoriesProps {
  readonly parentId: string;
  // Nombre annoncé par la catégorie, pour dimensionner le chargement.
  readonly count: number;
}

export default function GallerySubcategories({
  parentId,
  count,
}: GallerySubcategoriesProps) {
  const { t } = useTranslation("gallery");
  const subcategories = useSubcategories(parentId);

  return (
    <GallerySection
      title={t("category.subcategories")}
      description={t("category.subcategoriesHint")}
    >
      {subcategories.isPending && (
        <GallerySkeleton tiles={Math.min(count, 5)} compact />
      )}
      {subcategories.isError && (
        <ErrorLoadingCard message={t("errors.loadCategories")} />
      )}
      {subcategories.isSuccess && (
        <GalleryCategoryGrid categories={subcategories.data} compact />
      )}
    </GallerySection>
  );
}
