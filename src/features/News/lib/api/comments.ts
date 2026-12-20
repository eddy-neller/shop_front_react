import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  NewsComment,
  NewsCommentCreatePayload,
  NewsCommentListParams,
  NewsCommentUpdatePayload,
} from "@/features/News/types/news";

// Les commentaires d'un article, du plus ancien au plus récent (ordre fixé par l'API).
export const getComments = async (
  params: NewsCommentListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<NewsComment>> => {
  const response = await httpClient.get<NewsComment[]>(
    "/community/news/comments",
    { params, signal }
  );

  return readPaginationHeaders(response.data, response.headers);
};

// Réservé à l'auteur et aux modérateurs : sert le formulaire de correction.
export const getComment = async (
  id: string,
  signal?: AbortSignal
): Promise<NewsComment> => {
  const response = await httpClient.get<NewsComment>(
    `/community/news/comments/${id}`,
    { signal }
  );

  return response.data;
};

export const addComment = async (
  payload: NewsCommentCreatePayload
): Promise<NewsComment> => {
  const response = await httpClient.post<NewsComment>(
    "/community/news/comments",
    payload
  );

  return response.data;
};

export const editComment = async (
  id: string,
  payload: NewsCommentUpdatePayload
): Promise<NewsComment> => {
  const response = await httpClient.patch<NewsComment>(
    `/community/news/comments/${id}`,
    payload,
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );

  return response.data;
};

// Aucun corps en retour (204).
export const deleteComment = async (id: string): Promise<void> => {
  await httpClient.delete(`/community/news/comments/${id}`);
};
