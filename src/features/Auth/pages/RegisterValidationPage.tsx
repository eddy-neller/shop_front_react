import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { XCircle, Mail, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { validateActivation } from "@/features/Auth/lib/api/auth";
import RegisterActivationEmailResendForm from "@/features/Auth/components/RegisterActivationEmailResendForm";
import type { ValidateActivationPayload } from "@/features/Auth/types/auth";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import AuthPageLayout from "@/features/Auth/components/Layout/AuthPageLayout";
import AuthCard from "@/features/Auth/components/Layout/AuthCard";
import AuthStatusHero from "@/features/Auth/components/Layout/AuthStatusHero";

export default function RegisterValidationPage() {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("auth-registerValidation");
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const noToken = !token.trim();
  const [isTokenInvalid, setIsTokenInvalid] = useState<boolean | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: ValidateActivationPayload) =>
      validateActivation(payload),
    onSuccess: () => {
      // Stocker un flag dans sessionStorage pour indiquer que la validation a réussi
      if (typeof window !== "undefined") {
        sessionStorage.setItem("registerValidationSuccess", "true");
      }
      navigate("/register/validation/success", { state: {} });
    },
    onError: () => {
      setIsTokenInvalid(true);
    },
  });

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "register",
        linkProps: { to: "/register" },
        title: t("breadcrumb.register"),
      },
      {
        key: "register-validation",
        title: t("validation.breadcrumb"),
        active: true,
      },
    ]);
  }, [setBreadcrumbItems, t]);

  // Vérifier le token au chargement
  useEffect(() => {
    if (noToken) {
      setIsTokenInvalid(true);
    } else {
      mutation.mutate({ token });
    }
  }, [noToken, token]);

  // Afficher le loading
  if (isTokenInvalid === null) {
    return (
      <>
        <Helmet>
          <title>{t("validation.helmet.verify.title")}</title>
          <meta
            name="description"
            content={t("validation.helmet.verify.description")}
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
                  {t("validation.pending")}
                </p>
              </div>
            )}
          </AuthCard>
        </AuthPageLayout>
      </>
    );
  }

  // Si le token est invalide
  return (
    <>
      <Helmet>
        <title>{t("validation.helmet.invalid.title")}</title>
        <meta
          name="description"
          content={t("validation.helmet.invalid.description")}
        />
      </Helmet>

      <AuthPageLayout className="max-w-4xl">
        <AuthCard contentClassName="p-8">
          <AuthStatusHero
            tone="error"
            icon={<XCircle />}
            title={t("validation.invalid.title")}
            className="mb-6"
          >
            <p className="text-muted-foreground">
              {t("validation.invalid.text")}
            </p>
          </AuthStatusHero>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <Card className="border-0 shadow-sm h-full">
              <CardContent className="p-4">
                <div className="font-semibold mb-3">
                  {t("validation.resend.title")}
                </div>
                <RegisterActivationEmailResendForm />
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm h-full">
              <CardContent className="p-4 flex flex-col">
                <div className="font-semibold mb-3">
                  {t("validation.contact.title")}
                </div>
                <p className="text-muted-foreground text-sm mb-4">
                  {t("validation.contact.text")}
                </p>
                <div>
                  <Button
                    asChild
                    variant="default"
                    className="w-full rounded-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Link to="/contact" className="block">
                      <Mail className="mr-2 h-4 w-4" />
                      {t("validation.contact.cta")}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </AuthCard>
      </AuthPageLayout>
    </>
  );
}
