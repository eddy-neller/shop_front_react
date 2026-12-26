import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import VoteForm from "@/features/Survey/components/VoteForm";
import VoteResultPie from "@/features/Survey/components/VoteResultPie";
import { useQuestion, useVote } from "@/features/Survey/hooks/useSurvey";
import { useVoteStatus } from "@/features/Survey/hooks/useVoteStatus";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

interface SurveyQuestionCardProps {
  questionId: string;
}

// La question choisie : son formulaire de vote, puis ses résultats une fois
// que ce navigateur a voté.
export default function SurveyQuestionCard({
  questionId,
}: SurveyQuestionCardProps) {
  const { t } = useTranslation("survey");
  const { data: question, isPending, isError } = useQuestion(questionId);
  const { hasVoted, recordVote } = useVoteStatus(questionId);
  const vote = useVote();

  const handleVote = (answerId: string) => {
    vote.mutate(answerId, {
      // Retenu seulement si le vote a compté, pour pouvoir réessayer sinon.
      onSuccess: () => {
        recordVote();
        toast.success(t("toast.voteSuccess"));
      },
      // Dit aussi pourquoi : la passerelle limite les votes par adresse IP (429).
      onError: (error) =>
        handleAxiosError(error, undefined, true, t("toast.voteError")),
    });
  };

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) return <ErrorLoadingCard message={t("errors.notFound")} />;

  const answers = question.answers.map((answer) => ({
    ...answer,
    title: coupeMot(supRepLettre(answer.title), 20),
  }));

  return (
    <Card
      className="mx-auto w-full max-w-xl gap-0 py-0"
      role="region"
      aria-label={t("answers.questionAria")}
    >
      <CardHeader className="border-b p-4 text-center [.border-b]:pb-4">
        <h2 className="font-semibold">
          {coupeMot(supRepLettre(question.title), 20)}
        </h2>
      </CardHeader>
      <CardContent className="p-6">
        {hasVoted ? (
          <VoteResultPie answers={answers} />
        ) : (
          <VoteForm
            answers={answers}
            isPending={vote.isPending}
            onVote={handleVote}
          />
        )}
      </CardContent>
    </Card>
  );
}
