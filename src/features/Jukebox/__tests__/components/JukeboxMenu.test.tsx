import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import { partialMock } from "@/lib/utils/tests/partialMock";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
import rawChildren from "@/features/Jukebox/__tests__/fixtures/categories-children.json";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";
vi.mock("@/features/Jukebox/hooks/useJukebox", () => ({
  useCategories: vi.fn(),
}));
vi.mock("@/features/Jukebox/lib/api/jukebox", () => ({
  getCategoryChildren: vi.fn(),
}));
import { useCategories } from "@/features/Jukebox/hooks/useJukebox";
import { getCategoryChildren } from "@/features/Jukebox/lib/api/jukebox";
import JukeboxMenu from "@/features/Jukebox/components/JukeboxMenu";

const categories = rawCategories as JukeboxCategorySummary[];
const children = rawChildren as JukeboxCategorySummary[];
type CategoriesResult = ReturnType<typeof useCategories>;

describe("JukeboxMenu", () => {
  const onSelectCategory = vi.fn();
  const setup = (selectedCategoryId: string | null = null) =>
    renderComponentQuery(
      <JukeboxMenu
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={onSelectCategory}
      />
    );

  beforeEach(() => {
    vi.mocked(useCategories).mockReturnValue(
      partialMock<CategoriesResult>({
        data: categories,
        isPending: false,
        isError: false,
      })
    );
  });

  it("should show a spinner while loading", () => {
    vi.mocked(useCategories).mockReturnValue(
      partialMock<CategoriesResult>({ isPending: true, isError: false })
    );
    setup();

    expectSpinnerWhileLoading();
  });

  it("should show an error when the categories cannot load", () => {
    vi.mocked(useCategories).mockReturnValue(
      partialMock<CategoriesResult>({ isPending: false, isError: true })
    );
    setup();

    expect(
      screen.getByText("Error loading jukebox categories.")
    ).toBeInTheDocument();
  });

  it("should list the root categories with their own song count", () => {
    setup();

    expect(screen.getByText("Jazz")).toBeInTheDocument();
    expect(screen.getByText("Rock")).toBeInTheDocument();
    // Electro ne range ses morceaux que dans ses sous-catégories.
    expect(screen.getByText("Electro").closest("div.flex")).toHaveTextContent(
      "0"
    );
  });

  it("should show the subcategories and their songs on a category that unfolds", () => {
    setup();

    // Rock : 1 morceau, 2 sous-catégories, 5 morceaux dans celles-ci.
    const rock = screen.getByText("Rock").closest("div.flex");
    expect(rock).not.toBeNull();
    expect(
      within(rock as HTMLElement).getByTitle("2 subcategories")
    ).toHaveTextContent("2");
    expect(
      within(rock as HTMLElement).getByTitle("5 items in its subcategories")
    ).toHaveTextContent("5");
  });

  it("should leave the subcategory badges out of a leaf category", () => {
    setup();

    const jazz = screen.getByText("Jazz").closest("div.flex") as HTMLElement;
    expect(within(jazz).queryByTitle(/subcategor/)).not.toBeInTheDocument();
  });

  it("should only unfold the categories that have subcategories", () => {
    setup();

    expect(
      screen.queryByRole("button", {
        name: `Expand category ${categories[1].id}`,
      })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: `Expand category ${categories[2].id}`,
      })
    ).toBeInTheDocument();
  });

  it("should load the subcategories when a category unfolds", async () => {
    vi.mocked(getCategoryChildren).mockResolvedValueOnce(children);
    const user = userEvent.setup();
    setup();

    await user.click(
      screen.getByRole("button", {
        name: `Expand category ${categories[2].id}`,
      })
    );

    expect(await screen.findByText("Metal")).toBeInTheDocument();
    await waitFor(() =>
      expect(getCategoryChildren).toHaveBeenCalledWith(categories[2].id)
    );
  });

  it("should report the category picked", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(
      screen.getByRole("button", {
        name: `Select category ${categories[0].id}`,
      })
    );

    expect(onSelectCategory).toHaveBeenCalledWith(categories[0].id);
  });
});
