import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
import rawChildren from "@/features/Jukebox/__tests__/fixtures/categories-children.json";
import rawCategory from "@/features/Jukebox/__tests__/fixtures/category.json";
import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type {
  JukeboxCategory,
  JukeboxCategorySummary,
  JukeboxSong,
} from "@/features/Jukebox/types/jukebox";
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
  getSongs,
  listenSong,
} from "@/features/Jukebox/lib/api/jukebox";

const mockGet = httpClient.get as Mock;
const mockPatch = httpClient.patch as Mock;
const categories = rawCategories as JukeboxCategorySummary[];
const children = rawChildren as JukeboxCategorySummary[];
const category = rawCategory as JukeboxCategory;
const songs = rawSongs as JukeboxSong[];

describe("jukebox api", () => {
  it("should load the categories with the given filters", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(categories));
    const params = {
      level: 0,
      itemsPerPage: 100,
      order: { title: "asc" as const },
    };
    const signal = new AbortController().signal;

    await expect(getCategories(params, signal)).resolves.toEqual(categories);
    expect(mockGet).toHaveBeenCalledWith("/community/jukebox/categories", {
      params,
      signal,
    });
  });

  it("should load the direct subcategories of a category, by title", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(children));

    await expect(getCategoryChildren(categories[2].id)).resolves.toEqual(
      children
    );
    expect(mockGet).toHaveBeenCalledWith("/community/jukebox/categories", {
      params: {
        parent: categories[2].id,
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
      `/community/jukebox/categories/${category.id}`,
      { signal: undefined }
    );
  });

  it("should load a page of songs with its totals", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(songs, 200, "OK", {
        "x-total-count": "33",
        "x-total-pages": "2",
      })
    );
    const params = {
      category: category.id,
      page: 2,
      itemsPerPage: 30,
      order: { nbListen: "desc" as const },
    };

    await expect(getSongs(params)).resolves.toEqual({
      items: songs,
      totalItems: 33,
      totalPages: 2,
    });
    expect(mockGet).toHaveBeenCalledWith("/community/jukebox/songs", {
      params,
      signal: undefined,
    });
  });

  it("should count a listen of a song", async () => {
    mockPatch.mockResolvedValueOnce(makeAxiosResponse(null, 204));

    await expect(listenSong(songs[0].id)).resolves.toBeUndefined();
    expect(mockPatch).toHaveBeenCalledWith(
      `/community/jukebox/songs/${songs[0].id}/increment`,
      {},
      { headers: { "Content-Type": "application/merge-patch+json" } }
    );
  });
});
