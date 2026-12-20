import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import SiteDetailCard from "@/features/Portfolio/components/SiteDetailCard";
import { useSite } from "@/features/Portfolio/hooks/useSites";
import { truncate } from "@/lib/utils/helper";

// Longueur de la meta description tirée du texte du site.
const META_DESCRIPTION_LENGTH = 160;

export default function SiteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation("portfolio");
  const { setBreadcrumbItems } = useBreadcrumb();
  const { data: site, isPending, isError } = useSite(id);
  const siteTitle = site?.title;

  useEffect(() => {
    setBreadcrumbItems([
      { key: "portfolio", title: t("title"), linkProps: { to: "/portfolio" } },
      ...(siteTitle
        ? [{ key: "portfolio-site", title: siteTitle, active: true }]
        : []),
    ]);
  }, [siteTitle, setBreadcrumbItems, t]);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) {
    return (
      <PageShell className="py-8">
        <ErrorLoadingCard message={t("errors.loadSite")} />
      </PageShell>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("helmet.detail.title", { title: site.title })}</title>
        <meta
          name="description"
          content={truncate(site.description, META_DESCRIPTION_LENGTH)}
        />
      </Helmet>

      <PageShell className="py-8">
        <SiteDetailCard site={site} />
      </PageShell>
    </>
  );
}
