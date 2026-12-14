import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { PenLine } from "lucide-react";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import SignatureList from "@/features/Guestbook/components/SignatureList";

export default function GuestbookHomePage() {
  const { t } = useTranslation("guestbook");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([{ key: "guestbook", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell className="py-8">
        <div className="mx-auto max-w-3xl">
          <PageHeader title={t("title")}>{t("tagline")}</PageHeader>
          <div className="mb-8 flex justify-center">
            <Button asChild>
              <Link to="/guestbook/add">
                <PenLine className="h-4 w-4" aria-hidden="true" />
                {t("actions.add")}
              </Link>
            </Button>
          </div>
          <SignatureList />
        </div>
      </PageShell>
    </>
  );
}
