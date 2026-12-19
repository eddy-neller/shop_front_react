import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import type { AuthUser } from "@/features/User/types/user";
import {
  CATEGORIES_PER_MENU,
  getCategories,
  getCategory,
  getImages,
  viewImage,
} from "@/features/Gallery/lib/api/gallery";
import type {
  GalleryCategoryListParams,
  GalleryImageListParams,
} from "@/features/Gallery/types/gallery";
import { galleryKeys } from "@/lib/utils/queryKeys";

// Le défaut de l'API : ce que la page d'en_develop montrait d'une catégorie.
export const IMAGES_PER_PAGE = 30;

const ROOT_CATEGORY_PARAMS: GalleryCategoryListParams = {
  level: 0,
  itemsPerPage: CATEGORIES_PER_MENU,
  order: { title: "asc" },
};

// Les catégories racines du menu, par intitulé.
export const useCategories = () => {
  const userId = useAuthUser<AuthUser>()?.id;

  return useQuery({
    queryKey: galleryKeys.categories(userId, ROOT_CATEGORY_PARAMS),
    queryFn: ({ signal }) => getCategories(ROOT_CATEGORY_PARAMS, signal),
  });
};

export const useCategory = (id: string | undefined) => {
  const userId = useAuthUser<AuthUser>()?.id;

  return useQuery({
    queryKey: galleryKeys.category(userId, id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getCategory(id, signal);
    },
    enabled: !!id,
  });
};

// Page `page` (à partir de 1) des images d'une catégorie, les plus vues d'abord.
export const useImages = (categoryId: string | undefined, page: number) => {
  const userId = useAuthUser<AuthUser>()?.id;
  const params: GalleryImageListParams | undefined = categoryId
    ? {
        category: categoryId,
        page,
        itemsPerPage: IMAGES_PER_PAGE,
        order: { nbView: "desc" },
      }
    : undefined;

  return useQuery({
    queryKey: galleryKeys.images(userId, params),
    queryFn: ({ signal }) => {
      if (!params) throw new Error("ID not found.");
      return getImages(params, signal);
    },
    enabled: !!params,
  });
};

// Compte une vue, puis recharge les compteurs.
export const useImageView = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => viewImage(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: galleryKeys.all }),
  });
};
