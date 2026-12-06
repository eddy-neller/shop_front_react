import CategoryMenu from "@/components/CategoryMenu";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import { useCatalogContext } from "@/features/Shop/contexts/CatalogContext";
import { useCategories } from "@/features/Shop/hooks/useCatalog";
import { getCategoryChildren } from "@/features/Shop/lib/api/catalog";
import { useTranslation } from "react-i18next";

const CatalogMenu = () => {
  const { t } = useTranslation("catalog");
  const { data: categories, isPending, isError } = useCategories();
  const { selectedCategoryId, setSelectedCategoryId } = useCatalogContext();

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError || !categories) {
    return <ErrorLoadingCard message={t("errors.loadCategories")} />;
  }

  return (
    <CategoryMenu
      rawCategories={categories}
      getCategoryChildren={getCategoryChildren}
      selectedCategoryId={selectedCategoryId}
      onSelectCategory={setSelectedCategoryId}
    />
  );
};

export default CatalogMenu;
