import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import LoadingButton from "@/components/LoadingButton";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { SurveyAnswer } from "@/features/Survey/types/survey";

interface VoteFormProps {
  readonly answers: readonly SurveyAnswer[];
  isPending: boolean;
  onVote: (answerId: string) => void;
}

// Le choix reste local : la carte, remontée à chaque question, le remet à zéro.
export default function VoteForm({
  answers,
  isPending,
  onVote,
}: VoteFormProps) {
  const { t } = useTranslation("survey");
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedAnswerId) onVote(selectedAnswerId);
  };

  return (
    <form aria-label={t("form.label")} onSubmit={handleSubmit}>
      <RadioGroup
        name="surveyAnswer"
        value={selectedAnswerId ?? ""}
        onValueChange={setSelectedAnswerId}
        className="gap-3"
      >
        {answers.map((answer) => (
          <div key={answer.id} className="flex items-center gap-2">
            {/* Le contour par défaut des champs se voit à peine sur un rond vide. */}
            <RadioGroupItem
              value={answer.id}
              id={`answer-${answer.id}`}
              className="border-primary"
            />
            <Label htmlFor={`answer-${answer.id}`} className="font-normal">
              {answer.title}
            </Label>
          </div>
        ))}
      </RadioGroup>

      <div className="mt-6 text-center">
        <LoadingButton
          type="submit"
          disabled={!selectedAnswerId}
          isBusy={isPending}
          icon={<Check className="size-4" aria-hidden="true" />}
          label={t("form.vote.label")}
          busyLabel={t("form.vote.busy")}
        />
      </div>
    </form>
  );
}
