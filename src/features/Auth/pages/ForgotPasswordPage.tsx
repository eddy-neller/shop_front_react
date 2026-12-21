import { Link } from "react-router";
import { Helmet } from "react-helmet-async";
import {
  ArrowLeft,
  Lock,
  Shield,
  Users,
  Smile,
  CheckCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import ResetPasswordRequestForm from "@/features/Auth/components/ResetPasswordRequestForm";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { useEffect } from "react";
import AuthPageLayout from "@/features/Auth/components/Layout/AuthPageLayout";
import AuthCard from "@/features/Auth/components/Layout/AuthCard";
import AuthHero from "@/features/Auth/components/Layout/AuthHero";
import AuthInfoBox from "@/features/Auth/components/Layout/AuthInfoBox";
import BenefitItem from "@/features/Auth/components/Layout/BenefitItem";

export default function ForgotPasswordPage() {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("auth-forgotPassword");

  useEffect(() => {
    setBreadcrumbItems([
      { key: "forgot-password", title: t("breadcrumb.forgot"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("forms.resetRequest.helmet.title")}</title>
        <meta
          name="description"
          content={t("forms.resetRequest.helmet.description")}
        />
      </Helmet>

      <AuthPageLayout
        aside={
          <AuthCard className="h-full">
            <h2 className="text-xl font-bold mb-4">{t("forgot.why.title")}</h2>
            <div className="space-y-4 mb-6">
              <BenefitItem
                icon={<Shield className="text-blue-600" />}
                title={t("forgot.why.items.security.title")}
              >
                {t("forgot.why.items.security.text")}
              </BenefitItem>
              <BenefitItem
                icon={<Lock className="text-yellow-500" />}
                title={t("forgot.why.items.recovery.title")}
              >
                {t("forgot.why.items.recovery.text")}
              </BenefitItem>
              <BenefitItem
                icon={<Users />}
                title={t("forgot.why.items.support.title")}
              >
                {t("forgot.why.items.support.text")}
              </BenefitItem>
              <BenefitItem
                icon={<Smile className="text-green-600" />}
                title={t("forgot.why.items.peace.title")}
              >
                {t("forgot.why.items.peace.text")}
              </BenefitItem>
            </div>

            <AuthInfoBox>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  {t("forgot.stats.resetRate")}
                </span>
                <span className="bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                  99.9%
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                {t("forgot.stats.caption")}
              </div>
            </AuthInfoBox>
          </AuthCard>
        }
      >
        <AuthCard>
          <AuthHero
            icon={<Lock />}
            iconClassName="bg-yellow-500"
            title={t("forgot.hero.title")}
          >
            {t("forgot.hero.description")}
          </AuthHero>

          {/* Formulaire de réinitialisation */}
          <ResetPasswordRequestForm />

          {/* Lien retour */}
          <div className="flex justify-center mt-4 text-sm">
            <Link
              to="/login"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline-offset-4 hover:underline flex items-center"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              {t("forgot.links.backToSignIn")}
            </Link>
          </div>

          {/* Mentions confiance */}
          <div className="flex items-center justify-between flex-wrap gap-2 mt-6 pt-6 border-t">
            <div className="flex items-center text-muted-foreground text-sm">
              <Lock className="mr-2 h-4 w-4" />
              <span>{t("forgot.trust.secure")}</span>
            </div>
            <div className="flex items-center text-muted-foreground text-sm">
              <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
              <span>{t("forgot.trust.nospam")}</span>
            </div>
          </div>
        </AuthCard>
      </AuthPageLayout>
    </>
  );
}
