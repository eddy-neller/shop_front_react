import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, waitFor } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import rawImages from "@/features/Gallery/__tests__/fixtures/images.json";
import type {
  GalleryCategorySummary,
  GalleryImage,
} from "@/features/Gallery/types/gallery";
vi.mock("@/features/Gallery/lib/api/gallery", () => ({
  CATEGORIES_PER_MENU: 100,
  getImages: vi.fn(),
}));
import { getImages } from "@/features/Gallery/lib/api/gallery";
import GalleryCategoryTile from "@/features/Gallery/components/GalleryCategoryTile";

const categories = rawCategories as GalleryCategorySummary[];
const images = rawImages as GalleryImage[];
const [animaux, films, manga] = categories;

describe("GalleryCategoryTile", () => {
  const setup = (category: GalleryCategorySummary = animaux, compact = false) =>
    renderComponentQuery(
      <GalleryCategoryTile category={category} compact={compact} />
    );

  beforeEach(() => {
    vi.mocked(getImages).mockResolvedValue({
      items: [images[0]],
      totalItems: 3,
      totalPages: 3,
    });
  });

  it("should link to the category with its title and image count", () => {
    setup();

    expect(
      screen.getByRole("link", { name: "Animaux 3 images" })
    ).toHaveAttribute("href", `?cat=${animaux.id}`);
  });

  it("should count the images of the whole branch and the subcategories", () => {
    setup(manga);

    expect(
      screen.getByRole("link", { name: "Manga 53 images 2 subcategories" })
    ).toBeInTheDocument();
  });

  it("should show the most viewed image of the branch as its cover", async () => {
    const { container } = setup();

    await waitFor(() =>
      expect(container.querySelector("img")).toHaveAttribute(
        "src",
        images[0].imageUrl
      )
    );
    expect(getImages).toHaveBeenCalledWith(
      {
        category: animaux.id,
        includeSubcategories: true,
        page: 1,
        itemsPerPage: 1,
        order: { nbView: "desc" },
      },
      expect.any(AbortSignal)
    );
  });

  it("should take the cover from the subcategories of a category without its own images", async () => {
    const { container } = setup(films);

    await waitFor(() =>
      expect(container.querySelector("img")).toHaveAttribute(
        "src",
        images[0].imageUrl
      )
    );
    expect(getImages).toHaveBeenCalledWith(
      expect.objectContaining({
        category: films.id,
        includeSubcategories: true,
      }),
      expect.any(AbortSignal)
    );
  });

  it("should not look for a cover in a branch without images", () => {
    const { container } = setup({ ...films, nbImageTotal: 0 });

    expect(getImages).not.toHaveBeenCalled();
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });
});
