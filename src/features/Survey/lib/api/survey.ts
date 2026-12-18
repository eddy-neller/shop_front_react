import httpClient from "@/lib/api/httpClient";
import type {
  SurveyQuestion,
  SurveyQuestionListParams,
  SurveyQuestionSummary,
} from "@/features/Survey/types/survey";

export const getQuestions = async (
  params: SurveyQuestionListParams,
  signal?: AbortSignal
): Promise<SurveyQuestionSummary[]> => {
  const response = await httpClient.get<SurveyQuestionSummary[]>(
    "/community/survey/questions",
    { params, signal }
  );

  return response.data;
};

export const getQuestion = async (
  id: string,
  signal?: AbortSignal
): Promise<SurveyQuestion> => {
  const response = await httpClient.get<SurveyQuestion>(
    `/community/survey/questions/${id}`,
    { signal }
  );

  return response.data;
};

// Le vote ne renvoie aucun corps (204).
export const voteForAnswer = async (answerId: string): Promise<void> => {
  await httpClient.patch(
    `/community/survey/answers/${answerId}/increment`,
    {},
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );
};
