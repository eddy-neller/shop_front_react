import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawQuestion from "@/features/Survey/__tests__/fixtures/question.json";
import type { SurveyQuestion } from "@/features/Survey/types/survey";
import VoteForm from "@/features/Survey/components/VoteForm";

const { answers } = rawQuestion as SurveyQuestion;

describe("VoteForm", () => {
  const onVote = vi.fn();
  const setup = (isPending = false) =>
    renderComponentQuery(
      <VoteForm answers={answers} isPending={isPending} onVote={onVote} />
    );

  it("should render one choice per answer and a disabled vote button", () => {
    setup();

    expect(screen.getByRole("form", { name: "Vote form" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(answers.length);
    expect(screen.getByLabelText(answers[0].title)).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Vote" })).toBeDisabled();
  });

  it("should enable the vote button once an answer is chosen", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByLabelText(answers[1].title));

    expect(screen.getByLabelText(answers[1].title)).toBeChecked();
    expect(screen.getByRole("button", { name: "Vote" })).toBeEnabled();
  });

  it("should submit the chosen answer", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByLabelText(answers[2].title));
    await user.click(screen.getByRole("button", { name: "Vote" }));

    expect(onVote).toHaveBeenCalledWith(answers[2].id);
  });

  it("should lock the button while the vote is sent", () => {
    setup(true);

    const button = screen.getByRole("button", { name: /Voting/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});
