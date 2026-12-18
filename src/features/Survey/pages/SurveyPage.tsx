import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import SurveyMenu from "@/features/Survey/components/SurveyMenu";
import SurveyQuestionCard from "@/features/Survey/components/SurveyQuestionCard";

// Le sondage choisi vit dans l'URL (`?question=<id>`).
export default function SurveyPage() {
  const { t } = useTranslation("survey");
  const { setBreadcrumbItems } = useBreadcrumb();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedQuestionId = searchParams.get("question");

  useEffect(() => {
    setBreadcrumbItems([{ key: "survey", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  const handleSelectQuestion = (id: string) => {
    setSearchParams((params) => {
      const nextParams = new URLSearchParams(params);
      nextParams.set("question", id);
      return nextParams;
    });
  };

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell className="py-8">
        <div className="mx-auto max-w-3xl">
          <PageHeader title={t("title")}>{t("intro")}</PageHeader>
        </div>
        <div className="flex flex-col gap-6 md:flex-row">
          <aside className="w-full shrink-0 md:w-72">
            <SurveyMenu
              selectedQuestionId={selectedQuestionId}
              onSelectQuestion={handleSelectQuestion}
            />
          </aside>
          <section className="min-w-0 flex-1">
            {selectedQuestionId ? (
              // Remontée par question : le choix en cours repart de zéro.
              <SurveyQuestionCard
                key={selectedQuestionId}
                questionId={selectedQuestionId}
              />
            ) : (
              <p className="py-8 text-center text-lg text-muted-foreground">
                {t("page.select")}
              </p>
            )}
          </section>
        </div>
      </PageShell>
    </>
  );
}
