import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  CATEGORIES_PER_MENU,
  getCategories,
  getCategory,
  getImages,
  viewImage,
} from "@/features/Gallery/lib/api/gallery";
import type {
  GalleryCategoryListParams,
  GalleryImage,
  GalleryImageListParams,
} from "@/features/Gallery/types/gallery";
import type { PaginatedResult } from "@/lib/api/pagination";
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
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: galleryKeys.categories(userId, ROOT_CATEGORY_PARAMS),
    queryFn: ({ signal }) => getCategories(ROOT_CATEGORY_PARAMS, signal),
  });
};

// Sous-catégories directes d'une catégorie, par intitulé.
export const useSubcategories = (parentId: string) => {
  const userId = useAuthUser()?.id;
  const params: GalleryCategoryListParams = {
    parent: parentId,
    itemsPerPage: CATEGORIES_PER_MENU,
    order: { title: "asc" },
  };

  return useQuery({
    queryKey: galleryKeys.categories(userId, params),
    queryFn: ({ signal }) => getCategories(params, signal),
  });
};

export const useCategory = (id: string | undefined) => {
  const userId = useAuthUser()?.id;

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
  const userId = useAuthUser()?.id;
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

// Couverture d'une catégorie : l'image la plus vue de toute sa branche, pour
// qu'une catégorie dont les images sont rangées dans ses sous-catégories ait
// aussi la sienne. Sans id (branche sans image), rien n'est demandé.
export const useCategoryCover = (categoryId: string | undefined) => {
  const userId = useAuthUser()?.id;
  const params: GalleryImageListParams | undefined = categoryId
    ? {
        category: categoryId,
        includeSubcategories: true,
        page: 1,
        itemsPerPage: 1,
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
    // Une catégorie sans image renvoie une page vide.
    select: (result): GalleryImage | undefined => result.items[0],
  });
};

// Compte une vue, puis l'ajoute au compteur de l'image partout où le cache la
// garde (pages d'images et couvertures), sans rien relire : invalider la
// galerie redemandait, pour un clic, la page affichée, les catégories et la
// couverture de chaque tuile.
export const useImageView = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUser()?.id;

  return useMutation({
    mutationFn: (id: string) => viewImage(id),
    onSuccess: (_data, id) => {
      queryClient.setQueriesData<PaginatedResult<GalleryImage>>(
        { queryKey: galleryKeys.imageLists(userId) },
        (images) =>
          images && {
            ...images,
            items: images.items.map((image) =>
              image.id === id ? { ...image, nbView: image.nbView + 1 } : image
            ),
          }
      );
    },
  });
};
