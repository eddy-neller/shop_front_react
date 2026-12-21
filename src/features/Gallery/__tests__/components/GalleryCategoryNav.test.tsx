import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, within } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";
import GalleryCategoryNav from "@/features/Gallery/components/GalleryCategoryNav";

const categories = rawCategories as GalleryCategorySummary[];

describe("GalleryCategoryNav", () => {
  const setup = (activeId: string | null = null) =>
    renderComponentQuery(
      <GalleryCategoryNav categories={categories} activeId={activeId} />
    );

  const nav = () =>
    screen.getByRole("navigation", { name: "Gallery categories" });

  it("should link to the gallery home, then to each root category", () => {
    setup();

    const links = within(nav()).getAllByRole("link");
    expect(links).toHaveLength(categories.length + 1);
    expect(links[0]).toHaveAccessibleName("All");
    expect(links[0]).toHaveAttribute("href", ".");
    expect(
      within(nav()).getByRole("link", { name: "Manga 53 images" })
    ).toHaveAttribute("href", `?cat=${categories[2].id}`);
  });

  it("should mark the gallery home as current when no category is open", () => {
    setup();

    expect(within(nav()).getByRole("link", { name: "All" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("should mark the open root category as current", () => {
    setup(categories[1].id);

    expect(
      within(nav()).getByRole("link", { name: "Films 3 images" })
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(nav()).getByRole("link", { name: "All" })
    ).not.toHaveAttribute("aria-current");
  });
});
