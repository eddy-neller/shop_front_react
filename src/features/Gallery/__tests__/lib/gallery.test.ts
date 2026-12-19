import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import rawChildren from "@/features/Gallery/__tests__/fixtures/categories-children.json";
import rawCategory from "@/features/Gallery/__tests__/fixtures/category.json";
import rawImages from "@/features/Gallery/__tests__/fixtures/images.json";
import type {
  GalleryCategory,
  GalleryCategorySummary,
  GalleryImage,
} from "@/features/Gallery/types/gallery";
vi.mock("@/lib/api/httpClient", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));
import {
  getCategories,
  getCategory,
  getCategoryChildren,
  getImages,
  viewImage,
} from "@/features/Gallery/lib/api/gallery";

const mockGet = httpClient.get as Mock;
const mockPatch = httpClient.patch as Mock;
const categories = rawCategories as GalleryCategorySummary[];
const children = rawChildren as GalleryCategorySummary[];
const category = rawCategory as GalleryCategory;
const images = rawImages as GalleryImage[];

describe("gallery api", () => {
  it("should load the categories with the given filters", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(categories));
    const params = {
      level: 0,
      itemsPerPage: 100,
      order: { title: "asc" as const },
    };
    const signal = new AbortController().signal;

    await expect(getCategories(params, signal)).resolves.toEqual(categories);
    expect(mockGet).toHaveBeenCalledWith("/community/gallery/categories", {
      params,
      signal,
    });
  });

  it("should load the direct subcategories of a category, by title", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(children));

    await expect(getCategoryChildren(category.id)).resolves.toEqual(children);
    expect(mockGet).toHaveBeenCalledWith("/community/gallery/categories", {
      params: {
        parent: category.id,
        itemsPerPage: 100,
        order: { title: "asc" },
      },
      signal: undefined,
    });
  });

  it("should load a category", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(category));

    await expect(getCategory(category.id)).resolves.toEqual(category);
    expect(mockGet).toHaveBeenCalledWith(
      `/community/gallery/categories/${category.id}`,
      { signal: undefined }
    );
  });

  it("should load a page of images with its totals", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(images, 200, "OK", {
        "x-total-count": "33",
        "x-total-pages": "2",
      })
    );
    const params = {
      category: category.id,
      page: 2,
      itemsPerPage: 30,
      order: { nbView: "desc" as const },
    };

    await expect(getImages(params)).resolves.toEqual({
      items: images,
      totalItems: 33,
      totalPages: 2,
    });
    expect(mockGet).toHaveBeenCalledWith("/community/gallery/images", {
      params,
      signal: undefined,
    });
  });

  it("should count a view of an image", async () => {
    mockPatch.mockResolvedValueOnce(makeAxiosResponse(null, 204));

    await expect(viewImage(images[0].id)).resolves.toBeUndefined();
    expect(mockPatch).toHaveBeenCalledWith(
      `/community/gallery/images/${images[0].id}/increment`,
      {},
      { headers: { "Content-Type": "application/merge-patch+json" } }
    );
  });
});
