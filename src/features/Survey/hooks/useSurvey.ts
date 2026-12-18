import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import type { AuthUser } from "@/features/User/types/user";
import {
  getQuestion,
  getQuestions,
  voteForAnswer,
} from "@/features/Survey/lib/api/survey";
import type { SurveyQuestionListParams } from "@/features/Survey/types/survey";
import { surveyKeys } from "@/lib/utils/queryKeys";

// Le menu montre tous les sondages publiés, comme sur en_develop : l'API
// pagine, on demande donc son maximum en une page.
export const QUESTIONS_PER_MENU = 100;

const QUESTION_LIST_PARAMS: SurveyQuestionListParams = {
  page: 1,
  itemsPerPage: QUESTIONS_PER_MENU,
  published: true,
  order: { createdAt: "desc" },
};

export const useQuestions = () => {
  const userId = useAuthUser<AuthUser>()?.id;

  return useQuery({
    queryKey: surveyKeys.questions(userId, QUESTION_LIST_PARAMS),
    queryFn: ({ signal }) => getQuestions(QUESTION_LIST_PARAMS, signal),
  });
};

export const useQuestion = (id: string | undefined) => {
  const userId = useAuthUser<AuthUser>()?.id;

  return useQuery({
    queryKey: surveyKeys.question(userId, id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getQuestion(id, signal);
    },
    enabled: !!id,
  });
};

// Rafraîchit les totaux du menu et du camembert après un vote.
export const useVote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (answerId: string) => voteForAnswer(answerId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: surveyKeys.all }),
  });
};
