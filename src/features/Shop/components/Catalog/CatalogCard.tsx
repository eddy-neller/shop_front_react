import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import Spinner from "@/components/Spinner";
import CategoryCard from "@/features/Shop/components/Catalog/CategoryCard";
import Products from "@/features/Shop/components/Catalog/Products";
import { useCatalogData } from "@/features/Shop/hooks/useCatalog";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";

interface CatalogCardProps {
  selectedCategoryId: string;
}

export default function CatalogCard({ selectedCategoryId }: CatalogCardProps) {
  const { t } = useTranslation("catalog");
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPageParam(searchParams);
  const { category, products, isPending, isError } = useCatalogData(
    selectedCategoryId,
    page
  );

  const handlePageChange = (nextPage: number) => {
    setSearchParams((params) => setPageParam(params, nextPage));
  };

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError || !category.data || !products.data) {
    return <ErrorLoadingCard message={t("errors.loadData")} />;
  }

  if (isPastLastPage(page, products.data.totalPages)) {
    return (
      <LastPageRedirect
        totalPages={products.data.totalPages}
        isFetching={products.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <CategoryCard category={category.data} />
      <Products
        products={products.data.items}
        page={page}
        totalPages={products.data.totalPages}
        totalItems={products.data.totalItems}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
