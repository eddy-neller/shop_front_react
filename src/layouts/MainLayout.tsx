import { Link, Outlet, useLocation } from "react-router";
import { Fragment, Suspense, useEffect } from "react";
import ScrollToTop from "@/components/layout/ScrollToTop";
import Spinner from "@/components/Spinner";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import Header from "@/components/layout/Header";
import NavigationProgress from "@/components/layout/NavigationProgress";
import SkipLink from "@/components/layout/SkipLink";
import Footer from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/sonner";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import Hero from "@/components/home/Hero";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useBreadcrumbItems } from "@/contexts/BreadcrumbContext";
import { getAuthToken } from "@/lib/auth/authSession";
import { useLogout } from "@/features/Auth/hooks/useLogout";
import JukeboxPlayerDock from "@/features/Jukebox/components/JukeboxPlayerDock";
import { JukeboxPlayerProvider } from "@/features/Jukebox/contexts/JukeboxPlayerContext";
import {
  removeAuthLogoutListener,
  setupAuthLogoutListener,
} from "@/features/Auth/utils/authEventListener";

const CONTENT_ID = "content";

function MainLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  const isAuthenticated = useIsAuthenticated();
  const breadcrumbItems = useBreadcrumbItems();
  const { t } = useTranslation("common");

  // Fins de session subies (401 dans httpClient, jeton expiré ci-dessous) :
  // écoutées pour toute la durée de l'app, avant la vérification suivante.
  const { clearAndRedirect } = useLogout();
  useEffect(() => {
    setupAuthLogoutListener(clearAndRedirect);
    return () => removeAuthLogoutListener();
  }, [clearAndRedirect]);

  // Jeton expiré pendant l'utilisation : la session tombe au rendu suivant,
  // le jeton est encore là. Au chargement, clearExpiredSession() (App.tsx)
  // l'a déjà retiré : rien à signaler.
  useEffect(() => {
    if (!isAuthenticated && getAuthToken()) {
      window.dispatchEvent(
        new CustomEvent("auth:logout", {
          detail: { reason: "expired" },
        })
      );
    }
  }, [isAuthenticated]);

  // Le lecteur du jukebox vit ici : il continue de jouer d'une page à l'autre.
  return (
    <JukeboxPlayerProvider>
      <Helmet>
        <title>{t("meta.brand")}</title>
        <meta name="description" content={t("meta.description")} />
      </Helmet>
      <SkipLink targetId={CONTENT_ID} />
      <ScrollToTop />
      <NavigationProgress />
      {/* Colonne pleine hauteur : le footer reste en bas d'une page courte */}
      <div className="flex min-h-screen flex-col">
        <Header />
        {/* Prend le fond de la page quand elle en a un : le lecteur du jukebox,
            posé sous elle, laisserait voir celui du site de chaque côté. */}
        <main
          id={CONTENT_ID}
          tabIndex={-1}
          className="flex flex-1 flex-col text-foreground/70 outline-none has-[>.bg-page]:bg-page"
        >
          {/* Attente des traductions de la page : l'en-tête reste affiché. En
              changeant de page, l'ancienne reste jusqu'à ce que la nouvelle
              soit prête. */}
          <Suspense fallback={<Spinner loading />}>
            {isHomePage ? (
              <Hero />
            ) : (
              <Breadcrumb
                aria-label={t("breadcrumb.label")}
                className="container mx-auto px-4 py-3"
              >
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/">{t("breadcrumb.home")}</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  {breadcrumbItems.map((item) => (
                    <Fragment key={item.key}>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        {item.active ? (
                          <BreadcrumbPage>{item.title}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink asChild>
                            <Link
                              to={item.linkProps?.to ?? "#"}
                              {...item.linkProps}
                            >
                              {item.title}
                            </Link>
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </Fragment>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            )}
            <Outlet />
          </Suspense>
          <JukeboxPlayerDock />
        </main>
        <Footer />
      </div>
      <Toaster />
    </JukeboxPlayerProvider>
  );
}

export default MainLayout;
