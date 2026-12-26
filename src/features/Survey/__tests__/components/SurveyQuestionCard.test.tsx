import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawQuestion from "@/features/Survey/__tests__/fixtures/question.json";
import type { SurveyQuestion } from "@/features/Survey/types/survey";
vi.mock("@/features/Survey/lib/api/survey", () => ({
  getQuestions: vi.fn(),
  getQuestion: vi.fn(),
  voteForAnswer: vi.fn(),
}));
import { getQuestion, voteForAnswer } from "@/features/Survey/lib/api/survey";
import SurveyQuestionCard from "@/features/Survey/components/SurveyQuestionCard";

const question = rawQuestion as SurveyQuestion;
const voteKey = `survey_${question.id}_voted`;

describe("SurveyQuestionCard", () => {
  const setup = () =>
    renderComponentQuery(<SurveyQuestionCard questionId={question.id} />);

  beforeEach(() => {
    localStorage.clear();
    vi.mocked(getQuestion).mockResolvedValue(question);
  });

  it("should show a spinner while the question loads", () => {
    vi.mocked(getQuestion).mockReturnValue(new Promise(() => {}));
    setup();

    expectSpinnerWhileLoading();
  });

  it("should show an error when the question cannot load", async () => {
    vi.mocked(getQuestion).mockRejectedValue(
      makeAxiosError(404, "Not Found", {})
    );
    setup();

    expect(
      await screen.findByText("Question or answers not found")
    ).toBeInTheDocument();
  });

  it("should show the question and its vote form before voting", async () => {
    setup();

    const card = await screen.findByRole("region", { name: "Survey Answers" });
    expect(card).toHaveTextContent(question.title);
    expect(screen.getByRole("form", { name: "Vote form" })).toBeInTheDocument();
    question.answers.forEach((answer) =>
      expect(screen.getByLabelText(answer.title)).toBeInTheDocument()
    );
  });

  it("should show the results when this browser already voted", async () => {
    localStorage.setItem(voteKey, String(Date.now()));
    setup();

    expect(
      await screen.findByRole("region", { name: "Vote Results Pie Chart" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("should count the vote, thank the voter and show the results", async () => {
    vi.mocked(voteForAnswer).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    setup();

    await user.click(await screen.findByLabelText(question.answers[0].title));
    await user.click(screen.getByRole("button", { name: "Vote" }));

    expect(
      await screen.findByRole("region", { name: "Vote Results Pie Chart" })
    ).toBeInTheDocument();
    expect(voteForAnswer).toHaveBeenCalledWith(question.answers[0].id);
    expect(toast.success).toHaveBeenCalledWith("Thank you for voting!");
    expect(localStorage.getItem(voteKey)).not.toBeNull();
  });

  it("should say when the votes are limited and keep the form to retry", async () => {
    vi.mocked(voteForAnswer).mockRejectedValueOnce(
      makeAxiosError(429, "Too Many Requests", {})
    );
    const user = userEvent.setup();
    setup();

    await user.click(await screen.findByLabelText(question.answers[1].title));
    await user.click(screen.getByRole("button", { name: "Vote" }));

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Request limit reached", {
        description: "Too many requests. Please try again later.",
      })
    );
    expect(screen.getByRole("form", { name: "Vote form" })).toBeInTheDocument();
    expect(localStorage.getItem(voteKey)).toBeNull();
  });
});
