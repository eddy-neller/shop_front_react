import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  JukeboxCategory,
  JukeboxCategoryListParams,
  JukeboxCategorySummary,
  JukeboxSong,
  JukeboxSongListParams,
} from "@/features/Jukebox/types/jukebox";

// Une page de l'API au plus : le menu ne pagine pas.
export const CATEGORIES_PER_MENU = 100;

export const getCategories = async (
  params: JukeboxCategoryListParams,
  signal?: AbortSignal
): Promise<JukeboxCategorySummary[]> => {
  const response = await httpClient.get<JukeboxCategorySummary[]>(
    "/community/jukebox/categories",
    { params, signal }
  );

  return response.data;
};

// Sous-catégories directes, chargées quand le menu déplie leur parent.
export const getCategoryChildren = (
  parentId: string
): Promise<JukeboxCategorySummary[]> =>
  getCategories({
    parent: parentId,
    itemsPerPage: CATEGORIES_PER_MENU,
    order: { title: "asc" },
  });

export const getCategory = async (
  id: string,
  signal?: AbortSignal
): Promise<JukeboxCategory> => {
  const response = await httpClient.get<JukeboxCategory>(
    `/community/jukebox/categories/${id}`,
    { signal }
  );

  return response.data;
};

export const getSongs = async (
  params: JukeboxSongListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<JukeboxSong>> => {
  const response = await httpClient.get<JukeboxSong[]>(
    "/community/jukebox/songs",
    { params, signal }
  );

  return readPaginationHeaders(response.data, response.headers);
};

// Compte une écoute du morceau ; le back répond 204 sans corps.
export const listenSong = async (id: string): Promise<void> => {
  await httpClient.patch(
    `/community/jukebox/songs/${id}/increment`,
    {},
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );
};
