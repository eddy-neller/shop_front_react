import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import SiteList from "@/features/Portfolio/components/SiteList";

export default function PortfolioHomePage() {
  const { t } = useTranslation("portfolio");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([{ key: "portfolio", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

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
        <SiteList />
      </PageShell>
    </>
  );
}
