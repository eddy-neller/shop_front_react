import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  CATEGORIES_PER_MENU,
  getCategories,
  getCategory,
  getSongs,
  listenSong,
} from "@/features/Jukebox/lib/api/jukebox";
import type {
  JukeboxCategoryListParams,
  JukeboxSong,
  JukeboxSongListParams,
} from "@/features/Jukebox/types/jukebox";
import type { PaginatedResult } from "@/lib/api/pagination";
import { jukeboxKeys } from "@/lib/utils/queryKeys";

// Le défaut de l'API.
export const SONGS_PER_PAGE = 30;

const ROOT_CATEGORY_PARAMS: JukeboxCategoryListParams = {
  level: 0,
  itemsPerPage: CATEGORIES_PER_MENU,
  order: { title: "asc" },
};

// Page `page` (à partir de 1) des morceaux d'une catégorie, les plus écoutés
// d'abord.
const songListParams = (
  categoryId: string | undefined,
  page: number
): JukeboxSongListParams | undefined =>
  categoryId
    ? {
        category: categoryId,
        page,
        itemsPerPage: SONGS_PER_PAGE,
        order: { nbListen: "desc" },
      }
    : undefined;

// Les catégories racines, par intitulé.
export const useCategories = () => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: jukeboxKeys.categories(userId, ROOT_CATEGORY_PARAMS),
    queryFn: ({ signal }) => getCategories(ROOT_CATEGORY_PARAMS, signal),
  });
};

// Sous-catégories directes d'une catégorie, par intitulé.
export const useSubcategories = (parentId: string) => {
  const userId = useAuthUser()?.id;
  const params: JukeboxCategoryListParams = {
    parent: parentId,
    itemsPerPage: CATEGORIES_PER_MENU,
    order: { title: "asc" },
  };

  return useQuery({
    queryKey: jukeboxKeys.categories(userId, params),
    queryFn: ({ signal }) => getCategories(params, signal),
  });
};

export const useCategory = (id: string | undefined) => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: jukeboxKeys.category(userId, id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getCategory(id, signal);
    },
    enabled: !!id,
  });
};

export const useSongs = (categoryId: string | undefined, page: number) => {
  const userId = useAuthUser()?.id;
  const params = songListParams(categoryId, page);

  return useQuery({
    queryKey: jukeboxKeys.songs(userId, params),
    queryFn: ({ signal }) => {
      if (!params) throw new Error("ID not found.");
      return getSongs(params, signal);
    },
    enabled: !!params,
  });
};

// Compte une écoute, puis l'ajoute au compteur du morceau dans les pages
// chargées, sans les recharger : relue, une page se retrierait sur `nbListen`.
// Le lecteur joue une copie de sa liste : il continue d'une catégorie à
// l'autre, d'où toutes les pages et pas seulement celle affichée.
export const useSongListen = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUser()?.id;

  return useMutation({
    mutationFn: (id: string) => listenSong(id),
    onSuccess: (_data, id) => {
      queryClient.setQueriesData<PaginatedResult<JukeboxSong>>(
        { queryKey: jukeboxKeys.songLists(userId) },
        (songs) =>
          songs && {
            ...songs,
            items: songs.items.map((song) =>
              song.id === id ? { ...song, nbListen: song.nbListen + 1 } : song
            ),
          }
      );
    },
  });
};
