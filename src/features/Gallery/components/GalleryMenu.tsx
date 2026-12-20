import { useTranslation } from "react-i18next";
import CategoryMenu from "@/components/CategoryMenu";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import { useCategories } from "@/features/Gallery/hooks/useGallery";
import { getCategoryChildren } from "@/features/Gallery/lib/api/gallery";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";

// Les images rangées dans la catégorie même : celles que sa page affiche.
const countImages = (category: GalleryCategorySummary) => category.nbImage;
const countChildren = (category: GalleryCategorySummary) => category.nbChildren;
// Les images de ses sous-catégories, à toute profondeur.
const countBranchImages = (category: GalleryCategorySummary) =>
  category.nbImageTotal - category.nbImage;

interface GalleryMenuProps {
  // Sélection détenue par la page : le menu l'affiche et signale un clic.
  selectedCategoryId: string | null;
  onSelectCategory: (id: string) => void;
}

export default function GalleryMenu({
  selectedCategoryId,
  onSelectCategory,
}: GalleryMenuProps) {
  const { t } = useTranslation("gallery");
  const { data: categories, isPending, isError } = useCategories();

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) {
    return <ErrorLoadingCard message={t("errors.loadCategories")} />;
  }

  return (
    <CategoryMenu
      rawCategories={categories}
      getCategoryChildren={getCategoryChildren}
      getCount={countImages}
      getChildCount={countChildren}
      getBranchCount={countBranchImages}
      selectedCategoryId={selectedCategoryId}
      onSelectCategory={onSelectCategory}
    />
  );
}
