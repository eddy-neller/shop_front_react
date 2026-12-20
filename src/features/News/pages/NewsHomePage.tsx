import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import ArticleList from "@/features/News/components/ArticleList";

export default function NewsHomePage() {
  const { t } = useTranslation("news");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([{ key: "news", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell className="py-8">
        <div className="mx-auto max-w-4xl">
          <PageHeader title={t("title")}>{t("intro")}</PageHeader>
          <ArticleList />
        </div>
      </PageShell>
    </>
  );
}
