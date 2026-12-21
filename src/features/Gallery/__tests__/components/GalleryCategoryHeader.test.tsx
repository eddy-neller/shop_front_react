import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, within } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategory from "@/features/Gallery/__tests__/fixtures/category.json";
import rawChild from "@/features/Gallery/__tests__/fixtures/category-child.json";
import rawParent from "@/features/Gallery/__tests__/fixtures/category-parent.json";
import type { GalleryCategory } from "@/features/Gallery/types/gallery";
vi.mock("@/features/Gallery/lib/api/gallery", () => ({
  CATEGORIES_PER_MENU: 100,
  getImages: vi.fn(),
}));
import { getImages } from "@/features/Gallery/lib/api/gallery";
import GalleryCategoryHeader from "@/features/Gallery/components/GalleryCategoryHeader";

const category = rawCategory as GalleryCategory;
const child = rawChild as GalleryCategory;
const parent = rawParent as GalleryCategory;

describe("GalleryCategoryHeader", () => {
  const setup = (value: GalleryCategory = category) =>
    renderComponentQuery(<GalleryCategoryHeader category={value} />);

  beforeEach(() => {
    vi.mocked(getImages).mockResolvedValue({
      items: [],
      totalItems: 0,
      totalPages: 0,
    });
  });

  it("should show the title, the description and the image count", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 2, name: "Animaux" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Photos of pets and wild animals.")
    ).toBeInTheDocument();
    expect(screen.getByText("3 images")).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Parent categories" })
    ).not.toBeInTheDocument();
  });

  it("should link to the parent categories", () => {
    setup(child);

    const trail = screen.getByRole("navigation", {
      name: "Parent categories",
    });
    expect(within(trail).getByRole("link", { name: "Manga" })).toHaveAttribute(
      "href",
      `?cat=${child.ancestors[0].id}`
    );
  });

  it("should count the subcategories and the whole branch, not an empty shelf", () => {
    setup(parent);

    expect(screen.getByText("1 subcategory")).toBeInTheDocument();
    expect(screen.getByText("3 in all")).toBeInTheDocument();
    expect(screen.queryByText("0 images")).not.toBeInTheDocument();
  });
});
