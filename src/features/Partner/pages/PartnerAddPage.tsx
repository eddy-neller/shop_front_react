import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import PartnerAddForm from "@/features/Partner/components/PartnerAddForm";
import type { AuthUser } from "@/features/User/types/user";
import { Can } from "@/contexts/AbilityContext";
import { Action, SubjectType } from "@/lib/utils/ability";

export default function PartnerAddPage() {
  const userId = useAuthUser<AuthUser>()?.id;
  const { t } = useTranslation("partner");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([
      { key: "partner", title: t("title"), linkProps: { to: "/partner" } },
      { key: "partner-add", title: t("actions.add"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.add.title")}</title>
        <meta name="description" content={t("helmet.add.description")} />
      </Helmet>

      <PageShell className="py-8">
        <PageHeader title={t("actions.add")}>{t("tagline")}</PageHeader>
        <Can I={Action.CREATE} a={SubjectType.PARTNER}>
          {userId ? <PartnerAddForm userAccountId={userId} /> : null}
        </Can>
      </PageShell>
    </>
  );
}
