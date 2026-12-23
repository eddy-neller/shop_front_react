import { useEffect } from "react";
import { Link, useRouteError } from "react-router";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Home, RotateCw, TriangleAlert } from "lucide-react";
import StatusPage from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/button";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";

// Prend la place d'une page qui plante, ou dont le fichier JS ne se charge pas
// (site redéployé entre-temps, réseau coupé). Ses textes sont dans `common`,
// déjà chargé par la mise en page : un namespace à part pourrait manquer aussi.
export default function RouteErrorPage() {
  const error = useRouteError();
  const { t } = useTranslation("common");
  const { setBreadcrumbItems } = useBreadcrumb();
  const title = t("routeError.title");

  // Sinon le fil d'Ariane reste celui de la page précédente.
  useEffect(() => {
    setBreadcrumbItems([{ key: "route-error", title, active: true }]);
  }, [setBreadcrumbItems, title]);

  return (
    <>
      <Helmet>
        <title>{t("routeError.helmetTitle")}</title>
      </Helmet>

      <StatusPage
        icon={
          <TriangleAlert
            className="h-10 w-10 text-destructive"
            aria-hidden="true"
          />
        }
        title={t("routeError.heading")}
        subtitle={title}
        actions={
          <>
            <Button
              className="w-full"
              size="lg"
              onClick={() => window.location.reload()}
            >
              <RotateCw className="mr-2 h-4 w-4" aria-hidden="true" />
              {t("routeError.reload")}
            </Button>
            <Button asChild variant="outline" className="w-full" size="lg">
              <Link to="/">
                <Home className="mr-2 h-4 w-4" aria-hidden="true" />
                {t("routeError.home")}
              </Link>
            </Button>
          </>
        }
      >
        <p role="alert">{t("routeError.message")}</p>
        {/* En développement seulement : la pile n'aide pas un visiteur. */}
        {import.meta.env.DEV && error instanceof Error && (
          <pre className="mt-4 max-h-60 overflow-auto rounded-md bg-muted p-3 text-left text-xs">
            {error.stack ?? error.message}
          </pre>
        )}
      </StatusPage>
    </>
  );
}
