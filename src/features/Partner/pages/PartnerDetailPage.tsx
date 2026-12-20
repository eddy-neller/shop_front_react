import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import PartnerDetailCard from "@/features/Partner/components/PartnerDetailCard";
import { usePartner } from "@/features/Partner/hooks/usePartners";
import { truncate } from "@/lib/utils/helper";

// Longueur de la meta description tirée du texte du partenaire.
const META_DESCRIPTION_LENGTH = 160;

export default function PartnerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation("partner");
  const { setBreadcrumbItems } = useBreadcrumb();
  const { data: partner, isPending, isError } = usePartner(id);
  const partnerTitle = partner?.title;

  useEffect(() => {
    setBreadcrumbItems([
      { key: "partner", title: t("title"), linkProps: { to: "/partner" } },
      ...(partnerTitle
        ? [{ key: "partner-detail", title: partnerTitle, active: true }]
        : []),
    ]);
  }, [partnerTitle, setBreadcrumbItems, t]);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) {
    return (
      <PageShell className="py-8">
        <ErrorLoadingCard message={t("errors.loadPartner")} />
      </PageShell>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("helmet.detail.title", { title: partner.title })}</title>
        <meta
          name="description"
          content={truncate(partner.description, META_DESCRIPTION_LENGTH)}
        />
      </Helmet>

      <PageShell className="py-8">
        <PartnerDetailCard partner={partner} />
      </PageShell>
    </>
  );
}
