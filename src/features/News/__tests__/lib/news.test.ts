import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawArticles from "@/features/News/__tests__/fixtures/articles.json";
import rawArticle from "@/features/News/__tests__/fixtures/article.json";
import rawComments from "@/features/News/__tests__/fixtures/comments.json";
import rawComment from "@/features/News/__tests__/fixtures/comment.json";
import type {
  NewsArticle,
  NewsArticleSummary,
  NewsComment,
} from "@/features/News/types/news";
import { getArticle, getArticles } from "@/features/News/lib/api/articles";
import {
  addComment,
  deleteComment,
  editComment,
  getComment,
  getComments,
} from "@/features/News/lib/api/comments";

vi.mock("@/lib/api/httpClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockGet = httpClient.get as Mock;
const mockPost = httpClient.post as Mock;
const mockPatch = httpClient.patch as Mock;
const mockDelete = httpClient.delete as Mock;
const articles = rawArticles as NewsArticleSummary[];
const article = rawArticle as NewsArticle;
const comments = rawComments as NewsComment[];
const comment = rawComment as NewsComment;
const pageHeaders = { "x-total-count": "8", "x-total-pages": "2" };

describe("news articles api", () => {
  it("should load a page of articles with its totals", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(articles, 200, "OK", pageHeaders)
    );
    const params = {
      page: 2,
      itemsPerPage: 6,
      order: { createdAt: "desc" as const },
      published: true,
    };

    const result = await getArticles(params);

    expect(mockGet).toHaveBeenCalledWith("/community/news/articles", {
      params,
      signal: undefined,
    });
    expect(result).toEqual({ items: articles, totalItems: 8, totalPages: 2 });
  });

  it("should load one article by id", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(article));

    const result = await getArticle(article.id);

    expect(mockGet).toHaveBeenCalledWith(
      `/community/news/articles/${article.id}`,
      { signal: undefined }
    );
    expect(result).toEqual(article);
  });
});

describe("news comments api", () => {
  it("should load a page of an article's comments", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(comments, 200, "OK", pageHeaders)
    );
    const params = { article: article.id, page: 1, itemsPerPage: 6 };

    const result = await getComments(params);

    expect(mockGet).toHaveBeenCalledWith("/community/news/comments", {
      params,
      signal: undefined,
    });
    expect(result).toEqual({ items: comments, totalItems: 8, totalPages: 2 });
  });

  it("should load one comment by id", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(comment));

    await expect(getComment(comment.id)).resolves.toEqual(comment);
    expect(mockGet).toHaveBeenCalledWith(
      `/community/news/comments/${comment.id}`,
      { signal: undefined }
    );
  });

  it("should post a comment under its article", async () => {
    mockPost.mockResolvedValueOnce(makeAxiosResponse(comment, 201));
    const payload = { articleId: article.id, content: comment.content };

    await expect(addComment(payload)).resolves.toEqual(comment);
    expect(mockPost).toHaveBeenCalledWith("/community/news/comments", payload);
  });

  it("should send a correction as a merge patch", async () => {
    mockPatch.mockResolvedValueOnce(makeAxiosResponse(comment));

    await expect(
      editComment(comment.id, { content: "Corrected text." })
    ).resolves.toEqual(comment);
    expect(mockPatch).toHaveBeenCalledWith(
      `/community/news/comments/${comment.id}`,
      { content: "Corrected text." },
      { headers: { "Content-Type": "application/merge-patch+json" } }
    );
  });

  it("should delete a comment", async () => {
    mockDelete.mockResolvedValueOnce(makeAxiosResponse(null, 204));

    await expect(deleteComment(comment.id)).resolves.toBeUndefined();
    expect(mockDelete).toHaveBeenCalledWith(
      `/community/news/comments/${comment.id}`
    );
  });
});
