import ContactForm from "@/components/contact/ContactForm";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default function ContactPage() {
  const { t } = useTranslation("contact-us");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([{ key: "contact", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.title")}</title>
        <meta name="description" content={t("helmet.description")} />
      </Helmet>

      <PageShell>
        <div className="max-w-2xl mx-auto">
          <PageHeader title={t("hero.title")}>
            {t("hero.description")}
          </PageHeader>

          <ContactForm />
        </div>
      </PageShell>
    </>
  );
}
