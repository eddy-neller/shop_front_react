import { screen, within } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawQuestion from "@/features/Survey/__tests__/fixtures/question.json";
import type { SurveyQuestion } from "@/features/Survey/types/survey";
import VoteResultPie from "@/features/Survey/components/VoteResultPie";

const { answers } = rawQuestion as SurveyQuestion;

describe("VoteResultPie", () => {
  it("should give screen readers the votes of each answer", () => {
    renderComponentQuery(<VoteResultPie answers={answers} />);

    const region = screen.getByRole("region", {
      name: "Vote Results Pie Chart",
    });
    const results = within(region).getAllByRole("listitem");
    expect(results.map((item) => item.textContent)).toEqual([
      "Run home this moment and: 88 votes",
      "Hatter and just as the: 1 vote",
      "Oh, I shouldn't like THAT!'.: 55 votes",
    ]);
  });
});
