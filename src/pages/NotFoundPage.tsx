import { Link } from "react-router";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";
import StatusPage from "@/components/layout/StatusPage";
import BackButton from "@/components/not-found/BackButton";
import { useTranslation } from "react-i18next";

export default function NotFoundPage() {
  const { t } = useTranslation("notFound");

  return (
    <>
      <Helmet>
        <title>{t("helmet.title")}</title>
        <meta name="description" content={t("helmet.description")} />
      </Helmet>

      <StatusPage
        icon={<Search className="h-10 w-10 text-muted-foreground" />}
        title="404"
        subtitle={t("title")}
        actions={
          <>
            <Button asChild variant="outline" className="w-full" size="lg">
              <Link to="/" className="w-full">
                <Home className="mr-2 h-4 w-4" />
                {t("cta.home")}
              </Link>
            </Button>
            <BackButton />
          </>
        }
      >
        <p>{t("message")}</p>
      </StatusPage>
    </>
  );
}
