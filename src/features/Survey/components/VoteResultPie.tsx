import { Pie, PieChart } from "recharts";
import { useTranslation } from "react-i18next";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { SurveyAnswer } from "@/features/Survey/types/survey";

// Autant de couleurs (--chart-1 à --chart-8) que de réponses possibles.
const CHART_COLOR_COUNT = 8;

interface VoteResultPieProps {
  readonly answers: readonly SurveyAnswer[];
}

export default function VoteResultPie({ answers }: VoteResultPieProps) {
  const { t } = useTranslation("survey");

  // Une clé par réponse, sûre dans un nom de variable CSS (--color-answer-0).
  const chartConfig: ChartConfig = Object.fromEntries(
    answers.map((answer, index) => [
      `answer-${index}`,
      {
        label: answer.title,
        color: `var(--chart-${(index % CHART_COLOR_COUNT) + 1})`,
      },
    ])
  );
  const chartData = answers.map((answer, index) => ({
    answer: `answer-${index}`,
    nbVote: answer.nbVote,
    fill: `var(--color-answer-${index})`,
  }));

  return (
    <div role="region" aria-label={t("chart.aria")}>
      {/* Le graphique se voit ; les lecteurs d'écran lisent la liste. */}
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-auto h-112 w-full max-w-md"
        aria-hidden="true"
      >
        <PieChart>
          <ChartTooltip
            content={<ChartTooltipContent nameKey="answer" hideLabel />}
          />
          {/* Du haut, dans le sens horaire : recharts part de la droite, à l'envers. */}
          <Pie
            data={chartData}
            dataKey="nbVote"
            nameKey="answer"
            startAngle={90}
            endAngle={-270}
          />
          <ChartLegend
            content={
              <ChartLegendContent
                nameKey="answer"
                className="flex-wrap gap-2"
              />
            }
          />
        </PieChart>
      </ChartContainer>
      <ul className="sr-only">
        {answers.map((answer) => (
          <li key={answer.id}>
            {t("chart.answerVotes", {
              title: answer.title,
              count: answer.nbVote,
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}
