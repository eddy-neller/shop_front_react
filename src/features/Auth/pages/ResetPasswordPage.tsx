import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { XCircle, Loader2, Lock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useMutation } from "@tanstack/react-query";
import { checkPasswordResetToken } from "@/features/Auth/lib/api/auth";
import ResetPasswordConfirmForm from "@/features/Auth/components/ResetPasswordConfirmForm";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import AuthPageLayout from "@/features/Auth/components/Layout/AuthPageLayout";
import AuthCard from "@/features/Auth/components/Layout/AuthCard";
import AuthHero from "@/features/Auth/components/Layout/AuthHero";
import AuthStatusHero from "@/features/Auth/components/Layout/AuthStatusHero";
import AuthInfoBox from "@/features/Auth/components/Layout/AuthInfoBox";

export default function ResetPasswordPage() {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("auth-forgotPassword");

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const noToken = !token.trim();

  const mutation = useMutation({
    mutationFn: (token: string) => checkPasswordResetToken({ token }),
  });

  // Dérivé de l'URL et de la vérification : null tant qu'elle n'a pas abouti.
  const isTokenValid =
    noToken || mutation.isError ? false : mutation.isSuccess ? true : null;

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "forgot-password",
        linkProps: { to: "/forgot-password" },
        title: t("breadcrumb.forgot"),
      },
      { key: "reset-password", title: t("breadcrumb.reset"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  // Vérifier le token au chargement. `mutate` est stable, contrairement à
  // l'objet `mutation` qui change à chaque rendu.
  const { mutate } = mutation;
  useEffect(() => {
    if (!noToken) {
      mutate(token);
    }
  }, [noToken, token, mutate]);

  // Afficher la vérification
  if (isTokenValid === null) {
    return (
      <>
        <Helmet>
          <title>{t("reset.helmet.verify.title")}</title>
          <meta
            name="description"
            content={t("reset.helmet.verify.description")}
          />
        </Helmet>

        <AuthPageLayout>
          <AuthCard contentClassName="p-8">
            {mutation.isPending && (
              <div
                role="status"
                className="text-center"
                aria-live="polite"
                aria-busy="true"
              >
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
                <p className="text-muted-foreground mt-3 mb-0">
                  {t("reset.verify.message")}
                </p>
              </div>
            )}
          </AuthCard>
        </AuthPageLayout>
      </>
    );
  }

  // Si le token est invalide
  if (!isTokenValid) {
    return (
      <>
        <Helmet>
          <title>{t("reset.helmet.invalid.title")}</title>
          <meta
            name="description"
            content={t("reset.helmet.invalid.description")}
          />
        </Helmet>

        <AuthPageLayout>
          <AuthCard contentClassName="p-8">
            <AuthStatusHero
              tone="error"
              icon={<XCircle />}
              title={t("reset.invalid.title")}
            >
              <p className="text-muted-foreground mb-4">
                {t("reset.invalid.message")}
              </p>
              <Button
                asChild
                variant="default"
                className="rounded-full px-6 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Link to="/forgot-password">{t("reset.invalid.button")}</Link>
              </Button>
            </AuthStatusHero>
          </AuthCard>
        </AuthPageLayout>
      </>
    );
  }

  // Si le token est valide, afficher le formulaire
  return (
    <>
      <Helmet>
        <title>{t("forms.resetConfirm.helmet.title")}</title>
        <meta
          name="description"
          content={t("forms.resetConfirm.helmet.description")}
        />
      </Helmet>

      <AuthPageLayout
        aside={
          <AuthCard className="h-full">
            <h2 className="text-xl font-bold mb-4">
              {t("resetPassword.requirements.title")}
            </h2>
            <div className="mb-4">
              <p className="text-muted-foreground text-sm mb-3">
                {t("resetPassword.requirements.subtitle")}
              </p>
              <ul className="text-muted-foreground text-sm space-y-2">
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{t("resetPassword.requirements.items.length")}</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{t("resetPassword.requirements.items.uppercase")}</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{t("resetPassword.requirements.items.lowercase")}</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{t("resetPassword.requirements.items.number")}</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{t("resetPassword.requirements.items.special")}</span>
                </li>
              </ul>
            </div>

            <AuthInfoBox>
              <div className="text-sm text-muted-foreground">
                <strong>{t("resetPassword.requirements.tip.title")}</strong>
                <p className="mt-1">
                  {t("resetPassword.requirements.tip.message1")}
                </p>
                <p className="mt-1">
                  {t("resetPassword.requirements.tip.message2")}
                </p>
              </div>
            </AuthInfoBox>
          </AuthCard>
        }
      >
        <AuthCard>
          <AuthHero
            icon={<Lock />}
            iconClassName="bg-green-500"
            title={t("resetPassword.hero.title")}
          >
            {t("resetPassword.hero.description.prefix")}{" "}
            <strong>{t("resetPassword.hero.description.brand")}</strong>
            {t("resetPassword.hero.description.suffix")}
          </AuthHero>

          {/* Formulaire de confirmation */}
          <ResetPasswordConfirmForm token={token} />

          {/* Note de sécurité */}
          <Alert className="mt-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <strong>{t("resetPassword.securityNote.title")}</strong>{" "}
              {t("resetPassword.securityNote.message")}
            </AlertDescription>
          </Alert>
        </AuthCard>
      </AuthPageLayout>
    </>
  );
}
