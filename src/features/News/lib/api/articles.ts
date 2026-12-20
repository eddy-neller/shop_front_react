import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  NewsArticle,
  NewsArticleListParams,
  NewsArticleSummary,
} from "@/features/News/types/news";

export const getArticles = async (
  params: NewsArticleListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<NewsArticleSummary>> => {
  const response = await httpClient.get<NewsArticleSummary[]>(
    "/community/news/articles",
    { params, signal }
  );

  return readPaginationHeaders(response.data, response.headers);
};

export const getArticle = async (
  id: string,
  signal?: AbortSignal
): Promise<NewsArticle> => {
  const response = await httpClient.get<NewsArticle>(
    `/community/news/articles/${id}`,
    { signal }
  );

  return response.data;
};
