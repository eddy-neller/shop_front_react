import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import AddItemButton from "@/features/Auth/components/AddItemButton";
import { SubjectType } from "@/lib/utils/ability";
import PartnerList from "@/features/Partner/components/PartnerList";

export default function PartnerHomePage() {
  const { t } = useTranslation("partner");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([{ key: "partner", title: t("title"), active: true }]);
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
        <div className="mb-6">
          <AddItemButton
            permission={SubjectType.PARTNER}
            to="/partner/add"
            buttonText={t("actions.add")}
            message={t("messages.propose")}
          />
        </div>
        <PartnerList />
      </PageShell>
    </>
  );
}
