import "@/lib/utils/tests/mocks/mockAuthHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import rawCategory from "@/features/Gallery/__tests__/fixtures/category.json";
import rawImages from "@/features/Gallery/__tests__/fixtures/images.json";
import type {
  GalleryCategory,
  GalleryCategorySummary,
  GalleryImage,
} from "@/features/Gallery/types/gallery";
vi.mock("@/features/Gallery/lib/api/gallery", () => ({
  CATEGORIES_PER_MENU: 100,
  getCategories: vi.fn(),
  getCategoryChildren: vi.fn(),
  getCategory: vi.fn(),
  getImages: vi.fn(),
  viewImage: vi.fn(),
}));
import {
  getCategories,
  getCategory,
  getImages,
  viewImage,
} from "@/features/Gallery/lib/api/gallery";

const categories = rawCategories as GalleryCategorySummary[];
const category = rawCategory as GalleryCategory;
const images = rawImages as GalleryImage[];
const mangaId = categories[2].id;

describe("GalleryPage", () => {
  const setup = (path = "/gallery") => renderPage(path);

  const selectButton = async (id: string) =>
    screen.findByRole("button", { name: `Select category ${id}` });

  const lastImagePage = () => vi.mocked(getImages).mock.lastCall?.[0].page;

  beforeEach(() => {
    vi.mocked(getCategories).mockResolvedValue(categories);
    vi.mocked(getCategory).mockImplementation((id) =>
      Promise.resolve(
        id === mangaId
          ? { ...category, id: mangaId, title: "Manga", description: undefined }
          : category
      )
    );
    vi.mocked(getImages).mockResolvedValue({
      items: images,
      totalItems: 33,
      totalPages: 2,
    });
  });

  it("should render the title, helmet and breadcrumb", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Gallery" })
    ).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("E.N Develop - Gallery"));
    expect(
      within(screen.getByRole("navigation", { name: /breadcrumb/i })).getByText(
        "Gallery"
      )
    ).toHaveAttribute("aria-current", "page");
  });

  it("should invite the visitor to pick a category from the menu", async () => {
    setup();

    expect(
      await screen.findByText("Please select a category to view images.")
    ).toBeInTheDocument();
    expect(await selectButton(category.id)).toBeInTheDocument();
    expect(getCategory).not.toHaveBeenCalled();
    expect(getImages).not.toHaveBeenCalled();
  });

  it("should show an error when the categories cannot load", async () => {
    vi.mocked(getCategories).mockRejectedValue(
      makeAxiosError(500, "Server Error", {})
    );
    setup();

    expect(
      await screen.findByText("Error loading gallery categories.")
    ).toBeInTheDocument();
  });

  it("should open the category picked in the menu and keep it in the URL", async () => {
    const user = userEvent.setup();
    const { router } = setup();

    await user.click(await selectButton(category.id));

    expect(
      await screen.findByRole("heading", { level: 2, name: ".: Animaux" })
    ).toBeInTheDocument();
    expect(
      within(
        screen.getByRole("region", { name: "Gallery images" })
      ).getAllByRole("img")
    ).toHaveLength(3);
    expect(router.state.location.search).toBe(`?cat=${category.id}`);
  });

  it("should open the category and the page named in the URL", async () => {
    setup(`/gallery?cat=${category.id}&page=2`);

    expect(
      await screen.findByRole("img", { name: "Animaux, image 31" })
    ).toBeInTheDocument();
    expect(getImages).toHaveBeenCalledWith(
      {
        category: category.id,
        page: 2,
        itemsPerPage: 30,
        order: { nbView: "desc" },
      },
      expect.any(AbortSignal)
    );
  });

  it("should keep the page in the URL and drop it for another category", async () => {
    const user = userEvent.setup();
    const { router } = setup(`/gallery?cat=${category.id}`);

    const pagers = await screen.findAllByRole("navigation", {
      name: /pagination/i,
    });
    await user.click(within(pagers[0]).getByRole("link", { name: "Page 2" }));
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${category.id}&page=2`)
    );
    await waitFor(() => expect(lastImagePage()).toBe(2));

    await user.click(await selectButton(mangaId));
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${mangaId}`)
    );
    expect(
      await screen.findByRole("heading", { level: 2, name: ".: Manga" })
    ).toBeInTheDocument();
    expect(lastImagePage()).toBe(1);
  });

  it("should show an error when the category cannot load", async () => {
    vi.mocked(getCategory).mockRejectedValue(
      makeAxiosError(404, "Not Found", {})
    );
    setup(`/gallery?cat=${category.id}`);

    expect(
      await screen.findByText("Error loading gallery data")
    ).toBeInTheDocument();
  });

  it("should count a view and refresh the counters when an image is opened", async () => {
    vi.mocked(viewImage).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    setup(`/gallery?cat=${category.id}`);

    await user.click(
      await screen.findByRole("link", {
        name: "Open Animaux, image 1 in full size (new tab)",
      })
    );

    expect(viewImage).toHaveBeenCalledWith(images[0].id);
    await waitFor(() => expect(getImages).toHaveBeenCalledTimes(2));
  });
});
