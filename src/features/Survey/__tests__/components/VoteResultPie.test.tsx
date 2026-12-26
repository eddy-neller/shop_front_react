import { screen, within } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawQuestion from "@/features/Survey/__tests__/fixtures/question.json";
import type { SurveyQuestion } from "@/features/Survey/types/survey";
import VoteResultPie from "@/features/Survey/components/VoteResultPie";

const { answers } = rawQuestion as SurveyQuestion;

describe("VoteResultPie", () => {
  const setup = (shown = answers) =>
    renderComponentQuery(<VoteResultPie answers={shown} />);

  const legend = () =>
    within(screen.getByRole("list", { name: "Results by answer" }))
      .getAllByRole("listitem")
      .map((item) => item.textContent);

  it("should list the votes and the share of each answer", () => {
    setup();

    expect(
      screen.getByRole("region", { name: "Vote Results Pie Chart" })
    ).toBeInTheDocument();
    expect(legend()).toEqual([
      "Run home this moment and 88 votes (61%)",
      "Hatter and just as the 1 vote (1%)",
      "Oh, I shouldn't like THAT!'. 55 votes (38%)",
    ]);
  });

  it("should show no share when nobody has voted", () => {
    setup(answers.map((answer) => ({ ...answer, nbVote: 0 })));

    expect(legend()[0]).toBe("Run home this moment and 0 votes (0%)");
  });
});
