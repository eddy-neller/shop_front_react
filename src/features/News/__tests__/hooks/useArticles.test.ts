import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawArticles from "@/features/News/__tests__/fixtures/articles.json";
import rawArticle from "@/features/News/__tests__/fixtures/article.json";
import rawPendingArticle from "@/features/News/__tests__/fixtures/article-pending.json";
import type {
  NewsArticle,
  NewsArticleSummary,
} from "@/features/News/types/news";
import { newsKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/News/lib/api/articles", () => ({
  getArticles: vi.fn(),
  getArticle: vi.fn(),
}));
import { getArticle, getArticles } from "@/features/News/lib/api/articles";
import { useArticle, useArticles } from "@/features/News/hooks/useArticles";

const articles = rawArticles as NewsArticleSummary[];
const article = rawArticle as NewsArticle;
const pendingArticle = rawPendingArticle as NewsArticle;
const page = { items: articles, totalItems: 2, totalPages: 1 };
const params = {
  page: 2,
  itemsPerPage: 6,
  order: { createdAt: "desc" as const },
  published: true,
};

describe("useArticles", () => {
  const setup = (queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => useArticles(2), queryClient });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(null);
  });

  it("should load published articles, newest first, under the visitor key", async () => {
    vi.mocked(getArticles).mockResolvedValueOnce(page);
    const { result, queryClient } = setup();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getArticles).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    expect(
      queryClient.getQueryData(newsKeys.articles(undefined, params))
    ).toEqual(page);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getArticles).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not serve one account's list to another", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-a",
      roles: ["ROLE_ADMIN"],
    });
    vi.mocked(getArticles).mockResolvedValueOnce(page);
    const first = setup(client);
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();

    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-b",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getArticles).mockResolvedValueOnce({ ...page, items: [] });
    const second = setup(client);
    expect(second.result.current.data).toBeUndefined();
    await waitFor(() => expect(second.result.current.data?.items).toEqual([]));
    expect(getArticles).toHaveBeenCalledTimes(2);
    client.clear();
  });
});

describe("useArticle", () => {
  const setup = (id: string | undefined, queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => useArticle(id), queryClient });

  it("should load an article under the reader's key", async () => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-a",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getArticle).mockResolvedValueOnce(article);
    const { result, queryClient } = setup(article.id);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getArticle).toHaveBeenCalledWith(
      article.id,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(newsKeys.article("user-a", article.id))
    ).toEqual(article);
  });

  it("should not fetch without an id", () => {
    const { result } = setup(undefined);
    expect(result.current.fetchStatus).toBe("idle");
    expect(getArticle).not.toHaveBeenCalled();
  });

  it("should not show an author's pending article to another account", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    client.setQueryData(
      newsKeys.article("author-id", pendingArticle.id),
      pendingArticle
    );
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-b",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getArticle).mockRejectedValueOnce(new Error("Not found"));
    const { result } = setup(pendingArticle.id, client);
    expect(result.current.data).toBeUndefined();
    await waitFor(() => expect(result.current.isError).toBe(true));
    client.clear();
  });
});
