import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { UserPlus } from "lucide-react";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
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
        <div className="mb-6 flex justify-center">
          <Button asChild>
            <Link to="/user/contact/add">
              <UserPlus aria-hidden="true" />
              {t("home.add")}
            </Link>
          </Button>
        </div>
        <ContactList />
      </PageShell>
    </>
  );
}
