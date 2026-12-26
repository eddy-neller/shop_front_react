import { Pie, PieChart } from "recharts";
import { useTranslation } from "react-i18next";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { SurveyAnswer } from "@/features/Survey/types/survey";

// Autant de couleurs (--chart-1 à --chart-8) que de réponses possibles.
const CHART_COLOR_COUNT = 8;

const chartColor = (index: number) =>
  `var(--chart-${(index % CHART_COLOR_COUNT) + 1})`;

interface VoteResultPieProps {
  readonly answers: readonly SurveyAnswer[];
}

export default function VoteResultPie({ answers }: VoteResultPieProps) {
  const { t } = useTranslation("survey");
  const totalVotes = answers.reduce(
    (total, answer) => total + answer.nbVote,
    0
  );

  // Une clé par réponse, sûre dans un nom de variable CSS (--color-answer-0).
  const chartConfig: ChartConfig = Object.fromEntries(
    answers.map((answer, index) => [
      `answer-${index}`,
      { label: answer.title, color: chartColor(index) },
    ])
  );
  const chartData = answers.map((answer, index) => ({
    answer: `answer-${index}`,
    nbVote: answer.nbVote,
    fill: `var(--color-answer-${index})`,
  }));

  return (
    <div role="region" aria-label={t("chart.aria")}>
      {/* Le graphique se voit ; les lecteurs d'écran lisent la légende. */}
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square w-full max-w-80"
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
        </PieChart>
      </ChartContainer>
      <ul className="mt-4 divide-y text-sm" aria-label={t("chart.legend")}>
        {answers.map((answer, index) => (
          <li key={answer.id} className="flex items-center gap-3 py-2">
            <span
              className="size-3 shrink-0 rounded-[2px]"
              style={{ backgroundColor: chartColor(index) }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 wrap-break-word">
              {answer.title}
            </span>{" "}
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {t("chart.answerVotes", {
                count: answer.nbVote,
                share: totalVotes > 0 ? answer.nbVote / totalVotes : 0,
              })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
