import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
import rawChildren from "@/features/Jukebox/__tests__/fixtures/categories-children.json";
import rawCategory from "@/features/Jukebox/__tests__/fixtures/category.json";
import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type {
  JukeboxCategory,
  JukeboxCategorySummary,
  JukeboxSong,
} from "@/features/Jukebox/types/jukebox";
import { jukeboxKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/Jukebox/lib/api/jukebox", () => ({
  CATEGORIES_PER_MENU: 100,
  getCategories: vi.fn(),
  getCategory: vi.fn(),
  getSongs: vi.fn(),
  listenSong: vi.fn(),
}));
import {
  getCategories,
  getCategory,
  getSongs,
  listenSong,
} from "@/features/Jukebox/lib/api/jukebox";
import {
  useCategories,
  useCategory,
  useSongListen,
  useSongs,
  useSubcategories,
} from "@/features/Jukebox/hooks/useJukebox";

const categories = rawCategories as JukeboxCategorySummary[];
const category = rawCategory as JukeboxCategory;
const children = rawChildren as JukeboxCategorySummary[];
const songs = rawSongs as JukeboxSong[];
const songPage = { items: songs, totalItems: 3, totalPages: 1 };
const rootParams = {
  level: 0,
  itemsPerPage: 100,
  order: { title: "asc" as const },
};
const songParams = (page: number) => ({
  category: category.id,
  page,
  itemsPerPage: 30,
  order: { nbListen: "desc" as const },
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
      queryClient.getQueryData(jukeboxKeys.categories(rootParams))
    ).toEqual(categories);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getCategories).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("useSubcategories", () => {
  const rockId = categories[2].id;
  const childParams = {
    parent: rockId,
    itemsPerPage: 100,
    order: { title: "asc" as const },
  };

  it("should load the direct subcategories, by title", async () => {
    vi.mocked(getCategories).mockResolvedValueOnce(children);
    const { result, queryClient } = renderHookTest({
      useHook: () => useSubcategories(rockId),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getCategories).toHaveBeenCalledWith(
      childParams,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(jukeboxKeys.categories(childParams))
    ).toEqual(children);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getCategories).mockRejectedValueOnce(new Error("Failed"));
    const { result } = renderHookTest({
      useHook: () => useSubcategories(rockId),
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
    expect(queryClient.getQueryData(jukeboxKeys.category(category.id))).toEqual(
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

describe("useSongs", () => {
  const setup = (page = 1, queryClient?: QueryClient) =>
    renderHookTest({
      useHook: () => useSongs(category.id, page),
      queryClient,
    });

  it("should load a page of the category's songs, most listened first", async () => {
    vi.mocked(getSongs).mockResolvedValueOnce(songPage);
    const { result, queryClient } = setup(2);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getSongs).toHaveBeenCalledWith(
      songParams(2),
      expect.any(AbortSignal)
    );
    expect(queryClient.getQueryData(jukeboxKeys.songs(songParams(2)))).toEqual(
      songPage
    );
  });

  it("should expose loading errors", async () => {
    vi.mocked(getSongs).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch without a category", () => {
    const { result } = renderHookTest({
      useHook: () => useSongs(undefined, 1),
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getSongs).not.toHaveBeenCalled();
  });
});

describe("useSongListen", () => {
  // Sans observateur, une page mise en cache doit y rester le temps du test.
  const setup = () =>
    renderHookTest({
      useHook: () => useSongListen(),
      queryClient: new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: Infinity } },
      }),
    });

  it("should count a listen and add it to the cached page without a refetch", async () => {
    vi.mocked(listenSong).mockResolvedValueOnce(undefined);
    const { result, queryClient } = setup();
    const key = jukeboxKeys.songs(songParams(2));
    queryClient.setQueryData(key, songPage);
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(songs[1].id);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(listenSong).toHaveBeenCalledWith(songs[1].id);
    expect(
      queryClient
        .getQueryData<typeof songPage>(key)
        ?.items.map((song) => song.nbListen)
    ).toEqual([7375, 246, 1]);
    expect(invalidateSpy).not.toHaveBeenCalled();
  });

  it("should update the song on every cached page, whatever its category", async () => {
    vi.mocked(listenSong).mockResolvedValueOnce(undefined);
    const { result, queryClient } = setup();
    const otherKey = jukeboxKeys.songs({
      ...songParams(1),
      category: categories[1].id,
    });
    const shownKey = jukeboxKeys.songs(songParams(2));
    queryClient.setQueryData(otherKey, songPage);
    queryClient.setQueryData(shownKey, songPage);

    result.current.mutate(songs[0].id);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    for (const key of [otherKey, shownKey]) {
      expect(
        queryClient.getQueryData<typeof songPage>(key)?.items[0].nbListen
      ).toBe(7376);
    }
  });

  it("should leave an uncached page alone", async () => {
    vi.mocked(listenSong).mockResolvedValueOnce(undefined);
    const { result, queryClient } = setup();

    result.current.mutate(songs[0].id);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(
      queryClient.getQueryData(jukeboxKeys.songs(songParams(2)))
    ).toBeUndefined();
  });

  it("should expose a failed count", async () => {
    vi.mocked(listenSong).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    result.current.mutate(songs[0].id);

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
