import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  GalleryCategory,
  GalleryCategoryListParams,
  GalleryCategorySummary,
  GalleryImage,
  GalleryImageListParams,
} from "@/features/Gallery/types/gallery";

// Les listes de catégories paginent comme les autres (30 par défaut) : le menu
// n'en lit qu'une page, de 100. Au-delà de 100 racines ou de 100 sous-catégories
// d'une même catégorie, les suivantes manqueraient, et le total d'images de
// l'en-tête avec elles ; une galerie n'en compte pas autant.
export const CATEGORIES_PER_MENU = 100;

export const getCategories = async (
  params: GalleryCategoryListParams,
  signal?: AbortSignal
): Promise<GalleryCategorySummary[]> => {
  const response = await httpClient.get<GalleryCategorySummary[]>(
    "/community/gallery/categories",
    { params, signal }
  );

  return response.data;
};

export const getCategory = async (
  id: string,
  signal?: AbortSignal
): Promise<GalleryCategory> => {
  const response = await httpClient.get<GalleryCategory>(
    `/community/gallery/categories/${id}`,
    { signal }
  );

  return response.data;
};

export const getImages = async (
  params: GalleryImageListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<GalleryImage>> => {
  const response = await httpClient.get<GalleryImage[]>(
    "/community/gallery/images",
    { params, signal }
  );

  return readPaginationHeaders(response.data, response.headers);
};

// Compte une vue de l'image ; le back répond 204 sans corps.
export const viewImage = async (id: string): Promise<void> => {
  await httpClient.patch(
    `/community/gallery/images/${id}/increment`,
    {},
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );
};
