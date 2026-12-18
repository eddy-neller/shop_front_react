import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawQuestions from "@/features/Survey/__tests__/fixtures/questions.json";
import rawQuestion from "@/features/Survey/__tests__/fixtures/question.json";
import type {
  SurveyQuestion,
  SurveyQuestionSummary,
} from "@/features/Survey/types/survey";
vi.mock("@/lib/api/httpClient", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));
import {
  getQuestion,
  getQuestions,
  voteForAnswer,
} from "@/features/Survey/lib/api/survey";

const mockGet = httpClient.get as Mock;
const mockPatch = httpClient.patch as Mock;
const questions = rawQuestions as SurveyQuestionSummary[];
const question = rawQuestion as SurveyQuestion;

describe("survey api", () => {
  it("should load the questions with the given filters", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(questions));
    const params = {
      page: 1,
      itemsPerPage: 100,
      published: true,
      order: { createdAt: "desc" as const },
    };
    const signal = new AbortController().signal;

    await expect(getQuestions(params, signal)).resolves.toEqual(questions);
    expect(mockGet).toHaveBeenCalledWith("/community/survey/questions", {
      params,
      signal,
    });
  });

  it("should load a question with its answers", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(question));

    await expect(getQuestion(question.id)).resolves.toEqual(question);
    expect(mockGet).toHaveBeenCalledWith(
      `/community/survey/questions/${question.id}`,
      { signal: undefined }
    );
  });

  it("should vote for an answer as a merge patch", async () => {
    mockPatch.mockResolvedValueOnce(makeAxiosResponse(null, 204));
    const answerId = question.answers[0].id;

    await expect(voteForAnswer(answerId)).resolves.toBeUndefined();
    expect(mockPatch).toHaveBeenCalledWith(
      `/community/survey/answers/${answerId}/increment`,
      {},
      { headers: { "Content-Type": "application/merge-patch+json" } }
    );
  });
});
