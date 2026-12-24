import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  ForumCategory,
  ForumPost,
  ForumPostCreatePayload,
  ForumPostListParams,
  ForumPostUpdatePayload,
  ForumTopic,
  ForumTopicCreatePayload,
  ForumTopicListParams,
  ForumTopicModerationPayload,
  ForumTopicMovePayload,
  ForumTopicUpdatePayload,
} from "@/features/Forum/types/forum";

const MERGE_PATCH = {
  headers: { "Content-Type": "application/merge-patch+json" },
};

// Toute la page d'accueil du forum en une requête : les racines par rang,
// chacune avec ses sous-catégories, sans pagination.
export const getCategories = async (
  signal?: AbortSignal
): Promise<ForumCategory[]> => {
  const response = await httpClient.get<ForumCategory[]>(
    "/community/forum/categories",
    { signal }
  );

  return response.data;
};

// Les sujets rangés directement dans une catégorie, sans ceux de ses
// sous-catégories : épinglés d'abord, puis par message le plus récent.
export const getTopics = async (
  params: ForumTopicListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<ForumTopic>> => {
  const response = await httpClient.get<ForumTopic[]>(
    "/community/forum/topics",
    { params, signal }
  );

  return readPaginationHeaders(response.data, response.headers);
};

// Le sujet et son message initial.
export const getTopic = async (
  id: string,
  signal?: AbortSignal
): Promise<ForumTopic> => {
  const response = await httpClient.get<ForumTopic>(
    `/community/forum/topics/${id}`,
    { signal }
  );

  return response.data;
};

export const addTopic = async (
  payload: ForumTopicCreatePayload
): Promise<ForumTopic> => {
  const response = await httpClient.post<ForumTopic>(
    "/community/forum/topics",
    payload
  );

  return response.data;
};

export const editTopic = async (
  id: string,
  payload: ForumTopicUpdatePayload
): Promise<ForumTopic> => {
  const response = await httpClient.patch<ForumTopic>(
    `/community/forum/topics/${id}`,
    payload,
    MERGE_PATCH
  );

  return response.data;
};

export const moveTopic = async (
  id: string,
  payload: ForumTopicMovePayload
): Promise<ForumTopic> => {
  const response = await httpClient.patch<ForumTopic>(
    `/community/forum/topics/${id}/move`,
    payload,
    MERGE_PATCH
  );

  return response.data;
};

// Ouvre, ferme, épingle ou désépingle plusieurs sujets : tous ou aucun.
export const moderateTopics = async (
  payload: ForumTopicModerationPayload
): Promise<void> => {
  await httpClient.post("/community/forum/topics/moderate", payload);
};

// Une vue de plus, anonyme (204).
export const incrementTopicView = async (id: string): Promise<void> => {
  await httpClient.patch(
    `/community/forum/topics/${id}/increment`,
    undefined,
    MERGE_PATCH
  );
};

// Le sujet et tous ses messages (204).
export const deleteTopic = async (id: string): Promise<void> => {
  await httpClient.delete(`/community/forum/topics/${id}`);
};

// Les messages d'un sujet : l'initial d'abord, puis du plus ancien au plus
// récent.
export const getPosts = async (
  params: ForumPostListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<ForumPost>> => {
  const response = await httpClient.get<ForumPost[]>("/community/forum/posts", {
    params,
    signal,
  });

  return readPaginationHeaders(response.data, response.headers);
};

export const getPost = async (
  id: string,
  signal?: AbortSignal
): Promise<ForumPost> => {
  const response = await httpClient.get<ForumPost>(
    `/community/forum/posts/${id}`,
    { signal }
  );

  return response.data;
};

export const addPost = async (
  payload: ForumPostCreatePayload
): Promise<ForumPost> => {
  const response = await httpClient.post<ForumPost>(
    "/community/forum/posts",
    payload
  );

  return response.data;
};

export const editPost = async (
  id: string,
  payload: ForumPostUpdatePayload
): Promise<ForumPost> => {
  const response = await httpClient.patch<ForumPost>(
    `/community/forum/posts/${id}`,
    payload,
    MERGE_PATCH
  );

  return response.data;
};

// Le message initial ne se supprime pas (409) : c'est le sujet qu'on supprime.
export const deletePost = async (id: string): Promise<void> => {
  await httpClient.delete(`/community/forum/posts/${id}`);
};
