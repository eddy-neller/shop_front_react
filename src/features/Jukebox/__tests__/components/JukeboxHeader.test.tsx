import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";
import JukeboxHeader from "@/features/Jukebox/components/JukeboxHeader";

const categories = rawCategories as JukeboxCategorySummary[];

describe("JukeboxHeader", () => {
  it("should show the title and wait for the categories before the figures", () => {
    renderComponentQuery(<JukeboxHeader playing={false} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Jukebox" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("definition")).not.toBeInTheDocument();
  });

  it("should count the root categories and the songs of every branch", () => {
    renderComponentQuery(
      <JukeboxHeader categories={categories} playing={false} />
    );

    const [categoryCount, songCount] = screen.getAllByRole("definition");
    expect(categoryCount).toHaveTextContent("3");
    expect(songCount).toHaveTextContent("13");
    expect(screen.getByText("categories")).toBeInTheDocument();
    expect(screen.getByText("songs")).toBeInTheDocument();
  });
});
