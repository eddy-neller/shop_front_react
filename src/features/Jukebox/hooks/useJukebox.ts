import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import type { AuthUser } from "@/features/User/types/user";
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

// Les catégories racines du menu, par intitulé.
export const useCategories = () => {
  const userId = useAuthUser<AuthUser>()?.id;

  return useQuery({
    queryKey: jukeboxKeys.categories(userId, ROOT_CATEGORY_PARAMS),
    queryFn: ({ signal }) => getCategories(ROOT_CATEGORY_PARAMS, signal),
  });
};

export const useCategory = (id: string | undefined) => {
  const userId = useAuthUser<AuthUser>()?.id;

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
  const userId = useAuthUser<AuthUser>()?.id;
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

// Compte une écoute, puis l'ajoute au compteur de la page affichée sans la
// recharger : relue, la page se retrierait sur `nbListen`, et un morceau passé
// sur la page précédente s'arrêterait en pleine lecture.
export const useSongListen = (categoryId: string, page: number) => {
  const queryClient = useQueryClient();
  const userId = useAuthUser<AuthUser>()?.id;

  return useMutation({
    mutationFn: (id: string) => listenSong(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<PaginatedResult<JukeboxSong>>(
        jukeboxKeys.songs(userId, songListParams(categoryId, page)),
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
