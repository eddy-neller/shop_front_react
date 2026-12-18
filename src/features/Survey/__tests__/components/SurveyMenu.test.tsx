import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import { partialMock } from "@/lib/utils/tests/partialMock";
import rawQuestions from "@/features/Survey/__tests__/fixtures/questions.json";
import type { SurveyQuestionSummary } from "@/features/Survey/types/survey";
vi.mock("@/features/Survey/hooks/useSurvey", () => ({
  useQuestions: vi.fn(),
}));
import { useQuestions } from "@/features/Survey/hooks/useSurvey";
import SurveyMenu from "@/features/Survey/components/SurveyMenu";

const questions = rawQuestions as SurveyQuestionSummary[];
type QuestionsResult = ReturnType<typeof useQuestions>;

describe("SurveyMenu", () => {
  const onSelectQuestion = vi.fn();
  const setup = (selectedQuestionId: string | null = null) =>
    renderComponentQuery(
      <SurveyMenu
        selectedQuestionId={selectedQuestionId}
        onSelectQuestion={onSelectQuestion}
      />
    );

  beforeEach(() => {
    vi.mocked(useQuestions).mockReturnValue(
      partialMock<QuestionsResult>({
        data: questions,
        isPending: false,
        isError: false,
      })
    );
  });

  it("should show a spinner while loading", () => {
    vi.mocked(useQuestions).mockReturnValue(
      partialMock<QuestionsResult>({ isPending: true, isError: false })
    );
    setup();

    expectSpinnerWhileLoading();
  });

  it("should show an error when the surveys cannot load", () => {
    vi.mocked(useQuestions).mockReturnValue(
      partialMock<QuestionsResult>({ isPending: false, isError: true })
    );
    setup();

    expect(
      screen.getByText("Error loading surveys entries.")
    ).toBeInTheDocument();
  });

  it("should list every survey with its vote count", () => {
    setup();

    const menu = screen.getByRole("list", { name: "Survey menu" });
    expect(within(menu).getAllByRole("button")).toHaveLength(3);
    expect(
      within(menu).getByRole("button", { name: /Forty-two.*144 votes/ })
    ).toBeInTheDocument();
    expect(
      within(menu).getByRole("button", { name: /she had kept.*1 vote$/ })
    ).toBeInTheDocument();
  });

  it("should say when there is no survey yet", () => {
    vi.mocked(useQuestions).mockReturnValue(
      partialMock<QuestionsResult>({
        data: [],
        isPending: false,
        isError: false,
      })
    );
    setup();

    expect(screen.getByText("No survey yet.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("should report the survey clicked", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /Bill's got/ }));

    expect(onSelectQuestion).toHaveBeenCalledWith(questions[2].id);
  });

  it("should mark the selected survey", () => {
    setup(questions[1].id);

    expect(
      screen.getByRole("button", { name: /she had kept/ })
    ).toHaveAttribute("aria-current", "true");
    expect(
      screen.getByRole("button", { name: /Forty-two/ })
    ).not.toHaveAttribute("aria-current");
  });
});
