import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import ContactList from "@/features/Contact/components/ContactList";

export default function ContactHomePage() {
  const { t } = useTranslation("contact");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "user",
        title: t("breadcrumb.dashboard"),
        linkProps: { to: "/user" },
      },
      { key: "user-contact", title: t("breadcrumb.home"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell>
        <PageHeader title={t("title")}>{t("home.tagline")}</PageHeader>
        <p className="mx-auto mb-6 max-w-2xl text-center text-sm text-muted-foreground">
          {t("home.howToAdd")}
        </p>
        <ContactList />
      </PageShell>
    </>
  );
}
