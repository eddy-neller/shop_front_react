import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import CategoryBrowser from "@/components/category/CategoryBrowser";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import JukeboxCard from "@/features/Jukebox/components/JukeboxCard";
import JukeboxMenu from "@/features/Jukebox/components/JukeboxMenu";

// La catégorie choisie et la page de ses morceaux vivent dans l'URL
// (`?cat=<id>&page=<n>`).
export default function JukeboxPage() {
  const { t } = useTranslation("jukebox");
  const { setBreadcrumbItems } = useBreadcrumb();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get("cat");
  const parsedPage = Number(searchParams.get("page"));
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  useEffect(() => {
    setBreadcrumbItems([{ key: "jukebox", title: t("title"), active: true }]);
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
        <CategoryBrowser
          menu={
            <JukeboxMenu
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleSelectCategory}
            />
          }
        >
          {selectedCategoryId ? (
            <JukeboxCard
              categoryId={selectedCategoryId}
              page={page}
              onPageChange={handlePageChange}
            />
          ) : (
            <p className="py-8 text-center text-lg text-muted-foreground">
              {t("page.selectCategory")}
            </p>
          )}
        </CategoryBrowser>
      </PageShell>
    </>
  );
}
