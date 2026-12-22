import { useTranslation } from "react-i18next";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import CategorySection from "@/components/category/CategorySection";
import JukeboxCategoryGrid from "@/features/Jukebox/components/JukeboxCategoryGrid";
import JukeboxSkeleton from "@/features/Jukebox/components/JukeboxSkeleton";
import { useSubcategories } from "@/features/Jukebox/hooks/useJukebox";

interface JukeboxSubcategoriesProps {
  readonly parentId: string;
  // Nombre annoncé par la catégorie, pour dimensionner le chargement.
  readonly count: number;
}

export default function JukeboxSubcategories({
  parentId,
  count,
}: JukeboxSubcategoriesProps) {
  const { t } = useTranslation("jukebox");
  const subcategories = useSubcategories(parentId);

  return (
    <CategorySection
      title={t("category.subcategories")}
      description={t("category.subcategoriesHint")}
    >
      {subcategories.isPending && (
        <JukeboxSkeleton tiles={Math.min(count, 6)} compact />
      )}
      {subcategories.isError && (
        <ErrorLoadingCard message={t("errors.loadCategories")} />
      )}
      {subcategories.isSuccess && (
        <JukeboxCategoryGrid categories={subcategories.data} compact />
      )}
    </CategorySection>
  );
}
