import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawQuestion from "@/features/Survey/__tests__/fixtures/question.json";
import rawQuestions from "@/features/Survey/__tests__/fixtures/questions.json";
import type {
  SurveyQuestion,
  SurveyQuestionSummary,
} from "@/features/Survey/types/survey";
import { surveyKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/Survey/lib/api/survey", () => ({
  getQuestions: vi.fn(),
  getQuestion: vi.fn(),
  voteForAnswer: vi.fn(),
}));
import {
  getQuestion,
  getQuestions,
  voteForAnswer,
} from "@/features/Survey/lib/api/survey";
import {
  useQuestion,
  useQuestions,
  useVote,
} from "@/features/Survey/hooks/useSurvey";

const questions = rawQuestions as SurveyQuestionSummary[];
const question = rawQuestion as SurveyQuestion;
const listParams = {
  page: 1,
  itemsPerPage: 100,
  published: true,
  order: { createdAt: "desc" as const },
};

describe("useQuestions", () => {
  const setup = (queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => useQuestions(), queryClient });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(null);
  });

  it("should load the published questions, newest first", async () => {
    vi.mocked(getQuestions).mockResolvedValueOnce(questions);
    const { result, queryClient } = setup();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getQuestions).toHaveBeenCalledWith(
      listParams,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(surveyKeys.questions(undefined, listParams))
    ).toEqual(questions);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getQuestions).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not reuse an administrator's list for another reader", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    vi.mocked(useAuthUser).mockReturnValue({
      id: "admin-id",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getQuestions).mockResolvedValueOnce(
      questions.map((item) => ({ ...item, published: true }))
    );
    const admin = setup(client);
    await waitFor(() => expect(admin.result.current.isSuccess).toBe(true));
    admin.unmount();

    vi.mocked(useAuthUser).mockReturnValue(null);
    vi.mocked(getQuestions).mockResolvedValueOnce(questions);
    const visitor = setup(client);

    expect(visitor.result.current.data).toBeUndefined();
    await waitFor(() => expect(visitor.result.current.data).toEqual(questions));
    expect(getQuestions).toHaveBeenCalledTimes(2);
    visitor.unmount();
    client.clear();
  });
});

describe("useQuestion", () => {
  const setup = (
    id: string | undefined = question.id,
    queryClient?: QueryClient
  ) => renderHookTest({ useHook: () => useQuestion(id), queryClient });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(null);
  });

  it("should load a question under the reader's key", async () => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-a",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getQuestion).mockResolvedValueOnce(question);
    const { result, queryClient } = setup();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getQuestion).toHaveBeenCalledWith(
      question.id,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(surveyKeys.question("user-a", question.id))
    ).toEqual(question);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getQuestion).mockRejectedValueOnce(new Error("Not found"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch without an id", () => {
    const { result } = renderHookTest({
      useHook: () => useQuestion(undefined),
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getQuestion).not.toHaveBeenCalled();
  });

  it("should not show a visitor the unpublished question an administrator read", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    client.setQueryData(surveyKeys.question("admin-id", question.id), {
      ...question,
      published: false,
    });
    vi.mocked(getQuestion).mockRejectedValueOnce(new Error("Not found"));
    const { result } = setup(question.id, client);

    expect(result.current.data).toBeUndefined();
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
    client.clear();
  });
});

describe("useVote", () => {
  const setup = () => renderHookTest({ useHook: () => useVote() });

  it("should vote and refresh every survey query", async () => {
    vi.mocked(voteForAnswer).mockResolvedValueOnce(undefined);
    const { result, queryClient } = setup();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(question.answers[0].id);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(voteForAnswer).toHaveBeenCalledWith(question.answers[0].id);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: surveyKeys.all });
  });

  it("should expose a failed vote without refreshing", async () => {
    vi.mocked(voteForAnswer).mockRejectedValueOnce(new Error("Too many"));
    const { result, queryClient } = setup();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(question.answers[0].id);

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(invalidate).not.toHaveBeenCalled();
  });
});
