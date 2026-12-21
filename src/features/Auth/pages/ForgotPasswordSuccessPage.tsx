import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useNavigate } from "react-router";
import {
  CheckCircle,
  Mail,
  Clock,
  ArrowLeft,
  Shield,
  Users,
  Smile,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { readStringField } from "@/lib/utils/typeGuards";
import AuthPageLayout from "@/features/Auth/components/Layout/AuthPageLayout";
import AuthCard from "@/features/Auth/components/Layout/AuthCard";
import AuthHero from "@/features/Auth/components/Layout/AuthHero";
import AuthInfoBox from "@/features/Auth/components/Layout/AuthInfoBox";
import BenefitItem from "@/features/Auth/components/Layout/BenefitItem";

export default function ForgotPasswordSuccessPage() {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("auth-forgotPassword");
  const navigate = useNavigate();
  const location = useLocation();

  const email = readStringField(location.state, "email") ?? null;

  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [navigate, email]);

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "forgot-password",
        linkProps: { to: "/forgot-password" },
        title: t("breadcrumb.forgot"),
      },
      {
        key: "forgot-password-success",
        title: t("breadcrumb.success"),
        active: true,
      },
    ]);
  }, [setBreadcrumbItems, t]);

  if (!email) {
    return null; // Ou un loader pendant la redirection
  }

  return (
    <>
      <Helmet>
        <title>{t("forgot.success.helmet.title")}</title>
        <meta
          name="description"
          content={t("forgot.success.helmet.description")}
        />
      </Helmet>

      <AuthPageLayout
        aside={
          <AuthCard className="h-full">
            <h2 className="text-xl font-bold mb-4">
              {t("forgot.success.next.title")}
            </h2>
            <div className="space-y-4 mb-6">
              <BenefitItem
                icon={<Mail className="text-blue-600" />}
                title={t("forgot.success.next.items.check.title")}
              >
                {t("forgot.success.next.items.check.text")}
              </BenefitItem>
              <BenefitItem
                icon={<Shield className="text-yellow-500" />}
                title={t("forgot.success.next.items.link.title")}
              >
                {t("forgot.success.next.items.link.text")}
              </BenefitItem>
              <BenefitItem
                icon={<Users />}
                title={t("forgot.success.next.items.set.title")}
              >
                {t("forgot.success.next.items.set.text")}
              </BenefitItem>
              <BenefitItem
                icon={<Smile className="text-green-600" />}
                title={t("forgot.success.next.items.signin.title")}
              >
                {t("forgot.success.next.items.signin.text")}
              </BenefitItem>
            </div>

            <AuthInfoBox>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  {t("forgot.success.security.level")}
                </span>
                <Badge variant="secondary" className="bg-green-600 text-white">
                  {t("forgot.success.security.badge")}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {t("forgot.success.security.caption")}
              </div>
            </AuthInfoBox>
          </AuthCard>
        }
      >
        <AuthCard>
          <AuthHero
            icon={<CheckCircle />}
            iconClassName="bg-green-500"
            title={t("forgot.success.hero.title")}
          >
            {t("forgot.success.hero.subtitlePrefix")} <strong>{email}</strong>
          </AuthHero>

          {/* Message de succès */}
          <div className="text-center mb-6">
            <Mail className="text-blue-600 mx-auto mb-4 h-12 w-12" />
            <h5 className="mb-3 font-semibold">
              {t("forgot.success.message.title")}
            </h5>
            <p className="text-muted-foreground mb-4">
              {t("forgot.success.message.text")}
            </p>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-center text-muted-foreground text-sm mb-2">
                <Clock className="mr-2 h-4 w-4" />
                <span>{t("forgot.success.expiry")}</span>
              </div>
              <div className="text-muted-foreground text-sm">
                {t("forgot.success.notReceived.check")}{" "}
                <Link
                  to="/forgot-password"
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline-offset-4 hover:underline"
                >
                  {t("forgot.success.notReceived.requestLink")}
                </Link>
                .
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/login">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("forgot.success.actions.backToSignIn")}
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/forgot-password">
                <Mail className="mr-2 h-4 w-4" />
                {t("forgot.success.actions.sendAgain")}
              </Link>
            </Button>
          </div>

          {/* Mentions confiance */}
          <div className="flex items-center justify-between flex-wrap gap-2 mt-6 pt-6 border-t">
            <div className="flex items-center text-muted-foreground text-sm">
              <Shield className="mr-2 h-4 w-4" />
              <span>{t("forgot.success.trust.secure")}</span>
            </div>
            <div className="flex items-center text-muted-foreground text-sm">
              <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
              <span>{t("forgot.success.trust.nospam")}</span>
            </div>
          </div>
        </AuthCard>
      </AuthPageLayout>
    </>
  );
}
