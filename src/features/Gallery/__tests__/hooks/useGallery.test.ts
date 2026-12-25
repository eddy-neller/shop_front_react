import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import rawCategory from "@/features/Gallery/__tests__/fixtures/category.json";
import rawChildren from "@/features/Gallery/__tests__/fixtures/categories-children.json";
import rawImages from "@/features/Gallery/__tests__/fixtures/images.json";
import type {
  GalleryCategory,
  GalleryCategorySummary,
  GalleryImage,
} from "@/features/Gallery/types/gallery";
import { galleryKeys } from "@/lib/utils/queryKeys";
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
import {
  useCategories,
  useCategory,
  useCategoryCover,
  useImageView,
  useImages,
  useSubcategories,
} from "@/features/Gallery/hooks/useGallery";

const categories = rawCategories as GalleryCategorySummary[];
const category = rawCategory as GalleryCategory;
const children = rawChildren as GalleryCategorySummary[];
const images = rawImages as GalleryImage[];
const imagePage = { items: images, totalItems: 3, totalPages: 1 };
const rootParams = {
  level: 0,
  itemsPerPage: 100,
  order: { title: "asc" as const },
};
const imageParams = (page: number) => ({
  category: category.id,
  page,
  itemsPerPage: 30,
  order: { nbView: "desc" as const },
});

describe("useCategories", () => {
  const setup = () => renderHookTest({ useHook: () => useCategories() });

  it("should load the root categories, by title", async () => {
    vi.mocked(getCategories).mockResolvedValueOnce(categories);
    const { result, queryClient } = setup();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getCategories).toHaveBeenCalledWith(
      rootParams,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(galleryKeys.categories(rootParams))
    ).toEqual(categories);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getCategories).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("useSubcategories", () => {
  const childParams = {
    parent: category.id,
    itemsPerPage: 100,
    order: { title: "asc" as const },
  };

  it("should load the direct subcategories, by title", async () => {
    vi.mocked(getCategories).mockResolvedValueOnce(children);
    const { result, queryClient } = renderHookTest({
      useHook: () => useSubcategories(category.id),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getCategories).toHaveBeenCalledWith(
      childParams,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(galleryKeys.categories(childParams))
    ).toEqual(children);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getCategories).mockRejectedValueOnce(new Error("Failed"));
    const { result } = renderHookTest({
      useHook: () => useSubcategories(category.id),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("useCategory", () => {
  const setup = () =>
    renderHookTest({ useHook: () => useCategory(category.id) });

  it("should load a category", async () => {
    vi.mocked(getCategory).mockResolvedValueOnce(category);
    const { result, queryClient } = setup();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getCategory).toHaveBeenCalledWith(
      category.id,
      expect.any(AbortSignal)
    );
    expect(queryClient.getQueryData(galleryKeys.category(category.id))).toEqual(
      category
    );
  });

  it("should expose loading errors", async () => {
    vi.mocked(getCategory).mockRejectedValueOnce(new Error("Not found"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch without an id", () => {
    const { result } = renderHookTest({
      useHook: () => useCategory(undefined),
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getCategory).not.toHaveBeenCalled();
  });
});

describe("useImages", () => {
  const setup = (page = 1, queryClient?: QueryClient) =>
    renderHookTest({
      useHook: () => useImages(category.id, page),
      queryClient,
    });

  it("should load a page of the category's images, most viewed first", async () => {
    vi.mocked(getImages).mockResolvedValueOnce(imagePage);
    const { result, queryClient } = setup(2);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getImages).toHaveBeenCalledWith(
      imageParams(2),
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(galleryKeys.images(imageParams(2)))
    ).toEqual(imagePage);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getImages).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch without a category", () => {
    const { result } = renderHookTest({
      useHook: () => useImages(undefined, 1),
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getImages).not.toHaveBeenCalled();
  });
});

describe("useCategoryCover", () => {
  const coverParams = {
    category: category.id,
    includeSubcategories: true,
    page: 1,
    itemsPerPage: 1,
    order: { nbView: "desc" as const },
  };

  it("should pick the most viewed image of the whole branch", async () => {
    vi.mocked(getImages).mockResolvedValueOnce({
      items: [images[0]],
      totalItems: 3,
      totalPages: 3,
    });
    const { result } = renderHookTest({
      useHook: () => useCategoryCover(category.id),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(images[0]);
    expect(getImages).toHaveBeenCalledWith(
      coverParams,
      expect.any(AbortSignal)
    );
  });

  it("should give no cover to a category without images", async () => {
    vi.mocked(getImages).mockResolvedValueOnce({
      items: [],
      totalItems: 0,
      totalPages: 0,
    });
    const { result } = renderHookTest({
      useHook: () => useCategoryCover(category.id),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeUndefined();
  });

  it("should not fetch without a category", () => {
    const { result } = renderHookTest({
      useHook: () => useCategoryCover(undefined),
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getImages).not.toHaveBeenCalled();
  });
});

describe("useImageView", () => {
  const setup = (queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => useImageView(), queryClient });

  it("should add the view to every cached copy of the image, without a reload", async () => {
    vi.mocked(viewImage).mockResolvedValueOnce(undefined);
    // Des pages en cache sans composant qui les lise : gardées pour le test.
    const { result, queryClient } = setup(
      new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })
    );
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const coverParams = {
      ...imageParams(1),
      includeSubcategories: true,
      itemsPerPage: 1,
    };
    queryClient.setQueryData(galleryKeys.images(imageParams(1)), imagePage);
    queryClient.setQueryData(galleryKeys.images(coverParams), {
      items: [images[0]],
      totalItems: 3,
      totalPages: 3,
    });

    result.current.mutate(images[0].id);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(viewImage).toHaveBeenCalledWith(images[0].id);
    const nbViews = (
      params: typeof coverParams | ReturnType<typeof imageParams>
    ) =>
      queryClient
        .getQueryData<typeof imagePage>(galleryKeys.images(params))
        ?.items.map((image) => image.nbView);
    expect(nbViews(imageParams(1))).toEqual([
      images[0].nbView + 1,
      ...images.slice(1).map((image) => image.nbView),
    ]);
    expect(nbViews(coverParams)).toEqual([images[0].nbView + 1]);
    expect(invalidateSpy).not.toHaveBeenCalled();
    queryClient.clear();
  });

  it("should expose a failed count", async () => {
    vi.mocked(viewImage).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    result.current.mutate(images[0].id);

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
