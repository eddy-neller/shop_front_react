import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";
import JukeboxCategoryTile from "@/features/Jukebox/components/JukeboxCategoryTile";

const categories = rawCategories as JukeboxCategorySummary[];

describe("JukeboxCategoryTile", () => {
  it("should link to the category with its title and the songs of its branch", () => {
    renderComponentQuery(<JukeboxCategoryTile category={categories[2]} />);

    expect(
      screen.getByRole("link", { name: "Rock 6 songs 2 subcategories" })
    ).toHaveAttribute("href", `?cat=${categories[2].id}`);
  });

  it("should not mention subcategories when there are none", () => {
    renderComponentQuery(<JukeboxCategoryTile category={categories[1]} />);

    expect(screen.getByRole("link")).toHaveAccessibleName("Jazz 3 songs");
  });
});
