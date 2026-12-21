import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useNavigate } from "react-router";
import { CheckCircle, ArrowRight, IdCard, Shield, Gauge } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import AuthPageLayout from "@/features/Auth/components/Layout/AuthPageLayout";
import AuthCard from "@/features/Auth/components/Layout/AuthCard";
import AuthStatusHero from "@/features/Auth/components/Layout/AuthStatusHero";
import AuthInfoBox from "@/features/Auth/components/Layout/AuthInfoBox";

export default function RegisterValidationSuccessPage() {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("auth-registerValidation");
  const navigate = useNavigate();
  const location = useLocation();

  const isValid = location.state !== null && location.state !== undefined;

  useEffect(() => {
    if (!isValid) {
      navigate("/register", { replace: true });
    }
  }, [navigate, isValid]);

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "register",
        linkProps: { to: "/register" },
        title: t("breadcrumb.register"),
      },
      {
        key: "register-validation-success",
        active: true,
        title: t("breadcrumb.success"),
      },
    ]);
  }, [setBreadcrumbItems, t]);

  if (!isValid) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>{t("activationSuccess.helmet.title")}</title>
        <meta
          name="description"
          content={t("activationSuccess.helmet.description")}
        />
      </Helmet>

      <AuthPageLayout className="max-w-5xl">
        <AuthCard contentClassName="p-8">
          {/* HERO */}
          <AuthStatusHero
            tone="success"
            icon={<CheckCircle />}
            title={t("activationSuccess.hero.title")}
            className="mb-8"
          >
            <p className="text-muted-foreground mb-0">
              {t("activationSuccess.hero.subtitle")}
            </p>

            <div className="flex justify-center mt-6">
              <Button
                asChild
                variant="default"
                className="rounded-full px-6 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Link to="/login">{t("activationSuccess.hero.cta")}</Link>
              </Button>
            </div>
          </AuthStatusHero>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="grow border-t" />
            <div className="px-3 text-sm text-muted-foreground">
              {t("activationSuccess.next.title")}
            </div>
            <div className="grow border-t" />
          </div>

          {/* NEXT STEPS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Explore dashboard */}
            <Card className="h-full border-0 py-0 shadow-xs">
              <CardContent className="p-4">
                <div className="flex items-start">
                  <div className="rounded-full bg-blue-100 dark:bg-blue-900 inline-flex items-center justify-center mr-3 w-10 h-10">
                    <Gauge className="text-blue-600 dark:text-blue-400 h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold">
                      {t("activationSuccess.next.items.dashboard.title")}
                    </div>
                    <div className="text-muted-foreground text-sm">
                      {t("activationSuccess.next.items.dashboard.text")}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-3">
                  <Badge variant="secondary" className="opacity-75">
                    {t("activationSuccess.next.items.dashboard.badge")}
                  </Badge>
                  <Link
                    to="/login"
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline-offset-4 hover:underline"
                  >
                    {t("activationSuccess.next.items.dashboard.cta")}{" "}
                    <ArrowRight className="inline h-3 w-3 ml-1" />
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Complete profile */}
            <Card className="h-full border-0 py-0 shadow-xs">
              <CardContent className="p-4">
                <div className="flex items-start">
                  <div className="rounded-full bg-muted inline-flex items-center justify-center mr-3 w-10 h-10">
                    <IdCard className="text-muted-foreground h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold">
                      {t("activationSuccess.next.items.profile.title")}
                    </div>
                    <div className="text-muted-foreground text-sm">
                      {t("activationSuccess.next.items.profile.text")}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-3">
                  <Badge variant="secondary" className="opacity-75">
                    {t("activationSuccess.next.items.profile.badge")}
                  </Badge>
                  <Link
                    to="/login"
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline-offset-4 hover:underline"
                  >
                    {t("activationSuccess.next.items.profile.cta")}{" "}
                    <ArrowRight className="inline h-3 w-3 ml-1" />
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Secure account */}
            <Card className="h-full border-0 py-0 shadow-xs">
              <CardContent className="p-4">
                <div className="flex items-start">
                  <div className="rounded-full bg-green-100 dark:bg-green-900 inline-flex items-center justify-center mr-3 w-10 h-10">
                    <Shield className="text-green-600 dark:text-green-400 h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold">
                      {t("activationSuccess.next.items.security.title")}
                    </div>
                    <div className="text-muted-foreground text-sm">
                      {t("activationSuccess.next.items.security.text")}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-3">
                  <Badge variant="secondary" className="opacity-75">
                    {t("activationSuccess.next.items.security.badge")}
                  </Badge>
                  <Link
                    to="/login"
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline-offset-4 hover:underline"
                  >
                    {t("activationSuccess.next.items.security.cta")}{" "}
                    <ArrowRight className="inline h-3 w-3 ml-1" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* TRUST / INFO */}
          <AuthInfoBox className="mt-6">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="text-sm text-muted-foreground">
                {t("activationSuccess.trust.text")}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-green-600 text-white">
                  {t("activationSuccess.trust.badge")}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {t("activationSuccess.trust.caption")}
                </span>
              </div>
            </div>
          </AuthInfoBox>
        </AuthCard>
      </AuthPageLayout>
    </>
  );
}
