import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, Mail, Clock, LogIn } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { readStringField } from "@/lib/utils/typeGuards";
import AuthPageLayout from "@/features/Auth/components/Layout/AuthPageLayout";
import AuthCard from "@/features/Auth/components/Layout/AuthCard";
import AuthStatusHero from "@/features/Auth/components/Layout/AuthStatusHero";

export default function RegisterSuccessPage() {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("auth-register");
  const navigate = useNavigate();
  const location = useLocation();
  const email = readStringField(location.state, "email") ?? null;

  useEffect(() => {
    if (!email) {
      navigate("/register", { replace: true });
    }
  }, [navigate, email]);

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "register",
        linkProps: { to: "/register" },
        title: t("breadcrumb.register"),
      },
      { key: "register-success", active: true, title: t("breadcrumb.success") },
    ]);
  }, [setBreadcrumbItems, t]);

  if (!email) {
    return null; // Ou un loader pendant la redirection
  }

  return (
    <>
      <Helmet>
        <title>{t("registerSuccess.helmet.title")}</title>
        <meta
          name="description"
          content={t("registerSuccess.helmet.description")}
        />
      </Helmet>

      <AuthPageLayout>
        <AuthCard contentClassName="p-8">
          <AuthStatusHero
            tone="success"
            icon={<CheckCircle />}
            title={t("registerSuccess.hero.title")}
            className="mb-6"
          >
            <p className="text-muted-foreground">
              {t("registerSuccess.hero.subtitlePrefix")}{" "}
              <strong>{email}</strong>
            </p>
          </AuthStatusHero>

          <div className="mt-6 mb-6 space-y-3">
            <div className="flex items-start gap-3">
              <Mail className="mt-1 h-5 w-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="text-sm">
                  <strong>{t("registerSuccess.steps.mail.title")}</strong>{" "}
                  {t("registerSuccess.steps.mail.text")}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-1 h-5 w-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="text-sm">
                  {t("registerSuccess.steps.expiry.prefix")}{" "}
                  <strong>{t("registerSuccess.steps.expiry.highlight")}</strong>
                  {t("registerSuccess.steps.expiry.suffix")}
                </p>
              </div>
            </div>
          </div>

          <Alert className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
            <AlertDescription className="text-sm">
              <strong>{t("registerSuccess.alert.title")}</strong>{" "}
              {t("registerSuccess.alert.message")}
            </AlertDescription>
          </Alert>

          <div className="text-center">
            <Button
              asChild
              variant="default"
              className="rounded-full px-6 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Link to="/login">
                <LogIn className="mr-2 h-4 w-4" />
                {t("registerSuccess.cta")}
              </Link>
            </Button>
          </div>
        </AuthCard>
      </AuthPageLayout>
    </>
  );
}
