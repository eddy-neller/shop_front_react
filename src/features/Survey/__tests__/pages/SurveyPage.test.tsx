import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawQuestions from "@/features/Survey/__tests__/fixtures/questions.json";
import rawQuestion from "@/features/Survey/__tests__/fixtures/question.json";
import rawOtherQuestion from "@/features/Survey/__tests__/fixtures/question-other.json";
import type {
  SurveyQuestion,
  SurveyQuestionSummary,
} from "@/features/Survey/types/survey";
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

const questions = rawQuestions as SurveyQuestionSummary[];
const question = rawQuestion as SurveyQuestion;
const otherQuestion = rawOtherQuestion as SurveyQuestion;

describe("SurveyPage", () => {
  const setup = (path = "/survey") => renderPage(path);

  const menuButton = async (name: RegExp) =>
    within(await screen.findByRole("list", { name: "Survey menu" })).getByRole(
      "button",
      { name }
    );

  beforeEach(() => {
    localStorage.clear();
    vi.mocked(getQuestions).mockResolvedValue(questions);
    vi.mocked(getQuestion).mockImplementation((id) =>
      Promise.resolve(id === otherQuestion.id ? otherQuestion : question)
    );
  });

  it("should render the title, helmet and breadcrumb", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Surveys" })
    ).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("E.N Develop - Surveys"));
    expect(
      within(screen.getByRole("navigation", { name: /breadcrumb/i })).getByText(
        "Surveys"
      )
    ).toHaveAttribute("aria-current", "page");
  });

  it("should invite the visitor to pick a survey from the menu", async () => {
    setup();

    expect(
      await screen.findByText("Please select a survey you want to vote.")
    ).toBeInTheDocument();
    expect(await menuButton(/Forty-two/)).toBeInTheDocument();
    expect(getQuestion).not.toHaveBeenCalled();
  });

  it("should show an error when the surveys cannot load", async () => {
    vi.mocked(getQuestions).mockRejectedValue(
      makeAxiosError(500, "Server Error", {})
    );
    setup();

    expect(
      await screen.findByText("Error loading surveys entries.")
    ).toBeInTheDocument();
  });

  it("should open the survey picked in the menu and keep it in the URL", async () => {
    const user = userEvent.setup();
    const { router } = setup();

    await user.click(await menuButton(/Forty-two/));

    expect(
      await screen.findByRole("form", { name: "Vote form" })
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe(`?question=${question.id}`);
    expect(await menuButton(/Forty-two/)).toHaveAttribute(
      "aria-current",
      "true"
    );
  });

  it("should open the survey named in the URL", async () => {
    setup(`/survey?question=${otherQuestion.id}`);

    expect(
      await screen.findByLabelText(otherQuestion.answers[0].title)
    ).toBeInTheDocument();
    expect(getQuestion).toHaveBeenCalledWith(
      otherQuestion.id,
      expect.any(AbortSignal)
    );
  });

  it("should reset the chosen answer when another survey is picked", async () => {
    const user = userEvent.setup();
    const { router } = setup(`/survey?question=${question.id}`);

    await user.click(await screen.findByLabelText(question.answers[0].title));
    expect(screen.getByRole("button", { name: "Vote" })).toBeEnabled();

    await user.click(await menuButton(/she had kept/));
    expect(
      await screen.findByLabelText(otherQuestion.answers[0].title)
    ).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Vote" })).toBeDisabled();

    await act(() => router.navigate(`/survey?question=${question.id}`));
    expect(
      await screen.findByLabelText(question.answers[0].title)
    ).not.toBeChecked();
  });

  it("should vote, refresh the totals and show the results", async () => {
    vi.mocked(voteForAnswer).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    setup(`/survey?question=${question.id}`);

    await user.click(await screen.findByLabelText(question.answers[2].title));
    await user.click(screen.getByRole("button", { name: "Vote" }));

    expect(
      await screen.findByRole("region", { name: "Vote Results Pie Chart" })
    ).toBeInTheDocument();
    expect(voteForAnswer).toHaveBeenCalledWith(question.answers[2].id);
    expect(toast.success).toHaveBeenCalledWith("Thank you for voting!");
    await waitFor(() => expect(getQuestions).toHaveBeenCalledTimes(2));
    expect(getQuestion).toHaveBeenCalledTimes(2);
  });
});
