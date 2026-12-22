import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, within } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";
import JukeboxCategoryNav from "@/features/Jukebox/components/JukeboxCategoryNav";

const categories = rawCategories as JukeboxCategorySummary[];

describe("JukeboxCategoryNav", () => {
  const setup = (activeId: string | null = null) =>
    renderComponentQuery(
      <JukeboxCategoryNav categories={categories} activeId={activeId} />
    );

  const nav = () =>
    screen.getByRole("navigation", { name: "Jukebox categories" });

  it("should link to the jukebox home, then to each root category", () => {
    setup();

    const links = within(nav()).getAllByRole("link");
    expect(links).toHaveLength(categories.length + 1);
    expect(links[0]).toHaveAccessibleName("All");
    expect(links[0]).toHaveAttribute("aria-current", "page");
    expect(
      within(nav()).getByRole("link", { name: "Rock 6 songs" })
    ).toHaveAttribute("href", `?cat=${categories[2].id}`);
  });

  it("should mark the open root category as current", () => {
    setup(categories[1].id);

    expect(
      within(nav()).getByRole("link", { name: "Jazz 3 songs" })
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(nav()).getByRole("link", { name: "All" })
    ).not.toHaveAttribute("aria-current");
  });
});
