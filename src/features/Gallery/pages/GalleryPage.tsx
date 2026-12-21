import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import PageShell from "@/components/layout/PageShell";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import GalleryCard from "@/features/Gallery/components/GalleryCard";
import GalleryCategoryGrid from "@/features/Gallery/components/GalleryCategoryGrid";
import GalleryCategoryNav from "@/features/Gallery/components/GalleryCategoryNav";
import GalleryHeader from "@/features/Gallery/components/GalleryHeader";
import GallerySection from "@/features/Gallery/components/GallerySection";
import GallerySkeleton from "@/features/Gallery/components/GallerySkeleton";
import {
  useCategories,
  useCategory,
} from "@/features/Gallery/hooks/useGallery";

// La catégorie choisie et la page de ses images vivent dans l'URL
// (`?cat=<id>&page=<n>`) : les tuiles et les pastilles sont des liens.
export default function GalleryPage() {
  const { t } = useTranslation("gallery");
  const { setBreadcrumbItems } = useBreadcrumb();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get("cat");
  const parsedPage = Number(searchParams.get("page"));
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const categories = useCategories();
  // Même requête que la vue de la catégorie : elle situe sa racine.
  const selectedCategory = useCategory(selectedCategoryId ?? undefined);
  const activeRootId = selectedCategoryId
    ? (selectedCategory.data?.ancestors[0]?.id ?? selectedCategoryId)
    : null;

  useEffect(() => {
    setBreadcrumbItems([{ key: "gallery", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  const handlePageChange = (nextPage: number) => {
    setSearchParams((params) => {
      const nextParams = new URLSearchParams(params);

      if (nextPage <= 1) {
        nextParams.delete("page");
      } else {
        nextParams.set("page", String(nextPage));
      }

      return nextParams;
    });
  };

  const renderContent = () => {
    if (selectedCategoryId) {
      return (
        <GalleryCard
          categoryId={selectedCategoryId}
          page={page}
          onPageChange={handlePageChange}
        />
      );
    }
    if (categories.isPending) return <GallerySkeleton />;
    if (categories.isError) {
      return <ErrorLoadingCard message={t("errors.loadCategories")} />;
    }

    return (
      <GallerySection
        level={2}
        title={t("home.title")}
        description={t("home.subtitle")}
      >
        <GalleryCategoryGrid categories={categories.data} />
      </GallerySection>
    );
  };

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell className="pt-10 pb-16">
        <div className="flex flex-col gap-8">
          <GalleryHeader categories={categories.data} />
          {categories.isSuccess && (
            <GalleryCategoryNav
              categories={categories.data}
              activeId={activeRootId}
            />
          )}
          {renderContent()}
        </div>
      </PageShell>
    </>
  );
}
