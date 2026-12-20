import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import { partialMock } from "@/lib/utils/tests/partialMock";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import rawChildren from "@/features/Gallery/__tests__/fixtures/categories-children.json";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";
vi.mock("@/features/Gallery/hooks/useGallery", () => ({
  useCategories: vi.fn(),
}));
vi.mock("@/features/Gallery/lib/api/gallery", () => ({
  getCategoryChildren: vi.fn(),
}));
import { useCategories } from "@/features/Gallery/hooks/useGallery";
import { getCategoryChildren } from "@/features/Gallery/lib/api/gallery";
import GalleryMenu from "@/features/Gallery/components/GalleryMenu";

const categories = rawCategories as GalleryCategorySummary[];
const children = rawChildren as GalleryCategorySummary[];
type CategoriesResult = ReturnType<typeof useCategories>;

describe("GalleryMenu", () => {
  const onSelectCategory = vi.fn();
  const setup = (selectedCategoryId: string | null = null) =>
    renderComponentQuery(
      <GalleryMenu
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
      screen.getByText("Error loading gallery categories.")
    ).toBeInTheDocument();
  });

  it("should list the root categories with their own image count", () => {
    setup();

    expect(screen.getByText("Animaux")).toBeInTheDocument();
    expect(screen.getByText("Manga")).toBeInTheDocument();
    // Films ne range ses images que dans ses sous-catégories.
    expect(screen.getByText("Films").closest("div.flex")).toHaveTextContent(
      "0"
    );
  });

  it("should show the subcategories and their images on a category that unfolds", () => {
    setup();

    // Manga : 3 images, 2 sous-catégories, 50 images dans celles-ci.
    const manga = screen.getByText("Manga").closest("div.flex") as HTMLElement;
    expect(within(manga).getByTitle("2 subcategories")).toHaveTextContent("2");
    expect(
      within(manga).getByTitle("50 items in its subcategories")
    ).toHaveTextContent("50");
  });

  it("should leave the subcategory badges out of a leaf category", () => {
    setup();

    const animaux = screen
      .getByText("Animaux")
      .closest("div.flex") as HTMLElement;
    expect(within(animaux).queryByTitle(/subcategor/)).not.toBeInTheDocument();
  });

  it("should only unfold the categories that have subcategories", () => {
    setup();

    expect(
      screen.queryByRole("button", {
        name: `Expand category ${categories[0].id}`,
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

    expect(await screen.findByText("Akira")).toBeInTheDocument();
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
