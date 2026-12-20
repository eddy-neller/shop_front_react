import { Link, Outlet, useLocation } from "react-router";
import { Fragment, useEffect } from "react";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import Header from "@/components/layout/Header";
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

function MainLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  const isAuthenticated = useIsAuthenticated();
  const breadcrumbItems = useBreadcrumbItems();
  const { t } = useTranslation("common");

  useEffect(() => {
    if (!isAuthenticated && getAuthToken()) {
      window.dispatchEvent(
        new CustomEvent("auth:logout", {
          detail: { reason: "expired" },
        })
      );
    }
  }, [isAuthenticated]);

  return (
    <>
      <Helmet>
        <title>{t("meta.brand")}</title>
        <meta name="description" content={t("meta.description")} />
      </Helmet>
      <ScrollToTop />
      <Header />
      <main className="min-h-screen text-[#5a5a5a]">
        {isHomePage ? (
          <Hero />
        ) : (
          <Breadcrumb className="container mx-auto px-4 py-3">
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
        <Footer />
      </main>
      <Toaster />
    </>
  );
}

export default MainLayout;
