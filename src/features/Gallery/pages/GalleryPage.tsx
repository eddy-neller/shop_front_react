import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import GalleryCard from "@/features/Gallery/components/GalleryCard";
import GalleryMenu from "@/features/Gallery/components/GalleryMenu";

// La catégorie choisie et la page de ses images vivent dans l'URL
// (`?cat=<id>&page=<n>`).
export default function GalleryPage() {
  const { t } = useTranslation("gallery");
  const { setBreadcrumbItems } = useBreadcrumb();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get("cat");
  const parsedPage = Number(searchParams.get("page"));
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  useEffect(() => {
    setBreadcrumbItems([{ key: "gallery", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  // Une autre catégorie repart de sa première page.
  const handleSelectCategory = (id: string) => {
    setSearchParams((params) => {
      const nextParams = new URLSearchParams(params);
      nextParams.set("cat", id);
      nextParams.delete("page");
      return nextParams;
    });
  };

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

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell className="py-8">
        <div className="mx-auto max-w-3xl">
          <PageHeader title={t("title")}>{t("intro")}</PageHeader>
        </div>
        <div className="flex flex-col gap-6 md:flex-row">
          <aside className="w-full shrink-0 md:w-72">
            <GalleryMenu
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleSelectCategory}
            />
          </aside>
          <section className="min-w-0 flex-1">
            {selectedCategoryId ? (
              <GalleryCard
                categoryId={selectedCategoryId}
                page={page}
                onPageChange={handlePageChange}
              />
            ) : (
              <p className="py-8 text-center text-lg text-muted-foreground">
                {t("page.selectCategory")}
              </p>
            )}
          </section>
        </div>
      </PageShell>
    </>
  );
}
