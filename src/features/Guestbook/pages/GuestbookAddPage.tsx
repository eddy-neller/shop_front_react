import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import SignatureAddForm from "@/features/Guestbook/components/SignatureAddForm";

export default function GuestbookAddPage() {
  const { t } = useTranslation("guestbook");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([
      { key: "guestbook", title: t("title"), linkProps: { to: "/guestbook" } },
      { key: "guestbook-add", title: t("actions.add"), active: true },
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
        <SignatureAddForm />
      </PageShell>
    </>
  );
}
