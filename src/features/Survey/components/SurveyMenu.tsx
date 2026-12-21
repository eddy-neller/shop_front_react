import { ChartPie } from "lucide-react";
import { useTranslation } from "react-i18next";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useQuestions } from "@/features/Survey/hooks/useSurvey";
import { cn } from "@/lib/utils";
import { coupeMot, supRepLettre, truncate } from "@/lib/utils/helper";

interface SurveyMenuProps {
  // Sélection détenue par la page : le menu l'affiche et signale un clic.
  selectedQuestionId: string | null;
  onSelectQuestion: (id: string) => void;
}

export default function SurveyMenu({
  selectedQuestionId,
  onSelectQuestion,
}: SurveyMenuProps) {
  const { t } = useTranslation("survey");
  const { data: questions, isPending, isError } = useQuestions();

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) return <ErrorLoadingCard message={t("errors.loadEntries")} />;

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center gap-2 p-4">
        <ChartPie className="size-4 shrink-0" aria-hidden="true" />
        <h2 className="font-semibold leading-none">{t("menu.title")}</h2>
      </CardHeader>
      <CardContent className="p-2 pt-0">
        {questions.length === 0 ? (
          <p className="px-2 pb-2 text-sm text-muted-foreground">
            {t("menu.empty")}
          </p>
        ) : (
          <ul className="space-y-1" aria-label={t("menu.label")}>
            {questions.map((question) => {
              const isActive = question.id === selectedQuestionId;

              return (
                <li key={question.id}>
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(question.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      isActive &&
                        "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                    )}
                  >
                    <span>
                      {truncate(coupeMot(supRepLettre(question.title), 20), 25)}
                    </span>
                    <Badge
                      variant="secondary"
                      className="shrink-0 rounded-full"
                      aria-hidden="true"
                    >
                      {question.nbVote}
                    </Badge>
                    <span className="sr-only">
                      {t("menu.votes", { count: question.nbVote })}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
