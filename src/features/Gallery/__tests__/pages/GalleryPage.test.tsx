import "@/lib/utils/tests/mocks/mockAuthHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import rawChildren from "@/features/Gallery/__tests__/fixtures/categories-children.json";
import rawCategory from "@/features/Gallery/__tests__/fixtures/category.json";
import rawChild from "@/features/Gallery/__tests__/fixtures/category-child.json";
import rawParent from "@/features/Gallery/__tests__/fixtures/category-parent.json";
import rawImages from "@/features/Gallery/__tests__/fixtures/images.json";
import type {
  GalleryCategory,
  GalleryCategorySummary,
  GalleryImage,
} from "@/features/Gallery/types/gallery";
vi.mock("@/features/Gallery/lib/api/gallery", () => ({
  CATEGORIES_PER_MENU: 100,
  getCategories: vi.fn(),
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
const children = rawChildren as GalleryCategorySummary[];
const category = rawCategory as GalleryCategory;
const child = rawChild as GalleryCategory;
const parent = rawParent as GalleryCategory;
const images = rawImages as GalleryImage[];
const mangaId = categories[2].id;

describe("GalleryPage", () => {
  const setup = (path = "/gallery") => renderPage(path);

  const nav = () =>
    screen.findByRole("navigation", { name: "Gallery categories" });

  // Les pages d'images, hors couvertures (une seule image chacune).
  const imagePageCalls = () =>
    vi
      .mocked(getImages)
      .mock.calls.map(([params]) => params)
      .filter((params) => params.itemsPerPage === 30);
  const lastImagePage = () => {
    const calls = imagePageCalls();
    return calls[calls.length - 1]?.page;
  };

  beforeEach(() => {
    vi.mocked(getCategories).mockImplementation((params) =>
      Promise.resolve(params.parent ? children : categories)
    );
    vi.mocked(getCategory).mockImplementation((id) => {
      if (id === mangaId) {
        return Promise.resolve({
          ...category,
          id: mangaId,
          title: "Manga",
          description: undefined,
        });
      }
      if (id === parent.id) return Promise.resolve(parent);
      if (id === child.id) return Promise.resolve(child);
      return Promise.resolve(category);
    });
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

  it("should open on a tile per root category", async () => {
    setup();

    const home = await screen.findByRole("region", {
      name: "Explore by category",
    });
    expect(within(home).getAllByRole("link")).toHaveLength(categories.length);
    expect(
      within(home).getByRole("link", { name: "Animaux 3 images" })
    ).toBeInTheDocument();
    expect(
      within(await nav()).getByRole("link", { name: "All" })
    ).toHaveAttribute("aria-current", "page");
    expect(getCategory).not.toHaveBeenCalled();
    expect(imagePageCalls()).toHaveLength(0);
  });

  it("should show the gallery figures", async () => {
    setup();

    const figures = await screen.findAllByRole("definition");
    expect(figures[0]).toHaveTextContent("3");
    expect(figures[1]).toHaveTextContent("59");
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

  it("should open the category picked on the home and keep it in the URL", async () => {
    const user = userEvent.setup();
    const { router } = setup();

    const home = await screen.findByRole("region", {
      name: "Explore by category",
    });
    await user.click(within(home).getByRole("link", { name: /^Animaux/ }));

    expect(
      await screen.findByRole("heading", { level: 2, name: "Animaux" })
    ).toBeInTheDocument();
    expect(
      within(
        screen.getByRole("list", { name: "Images of Animaux" })
      ).getAllByRole("img")
    ).toHaveLength(3);
    expect(router.state.location.search).toBe(`?cat=${category.id}`);
    expect(
      within(await nav()).getByRole("link", { name: /^Animaux/ })
    ).toHaveAttribute("aria-current", "page");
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

  it("should go to the last page when the requested one is past the end", async () => {
    const { router } = setup(`/gallery?cat=${category.id}&page=9`);
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${category.id}&page=2`)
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

    await user.click(within(await nav()).getByRole("link", { name: /^Manga/ }));
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${mangaId}`)
    );
    expect(
      await screen.findByRole("heading", { level: 2, name: "Manga" })
    ).toBeInTheDocument();
    expect(lastImagePage()).toBe(1);
  });

  it("should go back to the gallery home from the category bar", async () => {
    const user = userEvent.setup();
    const { router } = setup(`/gallery?cat=${category.id}&page=2`);

    await user.click(within(await nav()).getByRole("link", { name: "All" }));

    await waitFor(() => expect(router.state.location.search).toBe(""));
    expect(
      await screen.findByRole("region", { name: "Explore by category" })
    ).toBeInTheDocument();
  });

  it("should list the subcategories of a category that keeps its images in them", async () => {
    vi.mocked(getImages).mockResolvedValue({
      items: [],
      totalItems: 0,
      totalPages: 0,
    });
    setup(`/gallery?cat=${parent.id}`);

    const subcategories = await screen.findByRole("region", {
      name: "Subcategories",
    });
    expect(
      await within(subcategories).findByRole("link", { name: /^Akira/ })
    ).toHaveAttribute("href", `/gallery?cat=${children[0].id}`);
    expect(getCategories).toHaveBeenCalledWith(
      { parent: parent.id, itemsPerPage: 100, order: { title: "asc" } },
      expect.any(AbortSignal)
    );
    expect(
      screen.queryByRole("region", { name: "Images" })
    ).not.toBeInTheDocument();
  });

  it("should mark the root of a subcategory as current in the category bar", async () => {
    setup(`/gallery?cat=${child.id}`);

    expect(
      await screen.findByRole("heading", { level: 2, name: "Akira" })
    ).toBeInTheDocument();
    await waitFor(async () =>
      expect(
        within(await nav()).getByRole("link", { name: /^Manga/ })
      ).toHaveAttribute("aria-current", "page")
    );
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

  it("should count a view and show it without reloading the page when an image is opened", async () => {
    vi.mocked(viewImage).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    setup(`/gallery?cat=${category.id}`);

    await user.click(
      await screen.findByRole("link", {
        name: "Open Animaux, image 1 in full size (new tab)",
      })
    );

    expect(viewImage).toHaveBeenCalledWith(images[0].id);
    expect(
      await screen.findByText(`${images[0].nbView + 1} views`)
    ).toBeInTheDocument();
    expect(imagePageCalls()).toHaveLength(1);
  });
});
