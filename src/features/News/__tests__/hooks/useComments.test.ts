import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawComments from "@/features/News/__tests__/fixtures/comments.json";
import rawComment from "@/features/News/__tests__/fixtures/comment.json";
import type { NewsComment } from "@/features/News/types/news";
import { newsKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/News/lib/api/comments", () => ({
  getComments: vi.fn(),
  getComment: vi.fn(),
  addComment: vi.fn(),
  editComment: vi.fn(),
  deleteComment: vi.fn(),
}));
import {
  addComment,
  deleteComment,
  editComment,
  getComment,
  getComments,
} from "@/features/News/lib/api/comments";
import {
  useAddComment,
  useComment,
  useComments,
  useDeleteComment,
  useEditComment,
} from "@/features/News/hooks/useComments";

const comments = rawComments as NewsComment[];
const comment = rawComment as NewsComment;
const page = { items: comments, totalItems: 2, totalPages: 1 };
const member = { id: "user-a", roles: ["ROLE_USER"] };

describe("useComments", () => {
  const setup = (articleId: string | undefined, queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => useComments(articleId, 2), queryClient });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(null);
  });

  it("should load a page of the article's comments", async () => {
    vi.mocked(getComments).mockResolvedValueOnce(page);
    const { result, queryClient } = setup(comment.articleId);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const params = { article: comment.articleId, page: 2, itemsPerPage: 6 };
    expect(getComments).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    expect(
      queryClient.getQueryData(newsKeys.comments(undefined, params))
    ).toEqual(page);
  });

  it("should not fetch without an article", () => {
    const { result } = setup(undefined);
    expect(result.current.fetchStatus).toBe("idle");
    expect(getComments).not.toHaveBeenCalled();
  });

  it("should expose loading errors", async () => {
    vi.mocked(getComments).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup(comment.articleId);
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not serve one account's comments to another", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    vi.mocked(useAuthUser).mockReturnValue(member);
    vi.mocked(getComments).mockResolvedValueOnce(page);
    const first = setup(comment.articleId, client);
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();

    vi.mocked(useAuthUser).mockReturnValue({ id: "user-b", roles: [] });
    vi.mocked(getComments).mockRejectedValueOnce(new Error("Not found"));
    const second = setup(comment.articleId, client);
    expect(second.result.current.data).toBeUndefined();
    await waitFor(() => expect(second.result.current.isError).toBe(true));
    client.clear();
  });
});

describe("useComment", () => {
  const setup = (id: string | undefined) =>
    renderHookTest({ useHook: () => useComment(id) });

  it("should load the comment to correct under the account key", async () => {
    vi.mocked(useAuthUser).mockReturnValue(member);
    vi.mocked(getComment).mockResolvedValueOnce(comment);
    const { result, queryClient } = setup(comment.id);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(
      queryClient.getQueryData(newsKeys.comment("user-a", comment.id))
    ).toEqual(comment);
  });

  it("should not fetch for a visitor or without an id", () => {
    vi.mocked(useAuthUser).mockReturnValue(null);
    expect(setup(comment.id).result.current.fetchStatus).toBe("idle");
    vi.mocked(useAuthUser).mockReturnValue(member);
    expect(setup(undefined).result.current.fetchStatus).toBe("idle");
    expect(getComment).not.toHaveBeenCalled();
  });
});

describe("comment mutations", () => {
  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(member);
  });

  it("should add a comment and refresh the reader's news", async () => {
    vi.mocked(addComment).mockResolvedValueOnce(comment);
    const { result, queryClient } = renderHookTest({
      useHook: () => useAddComment(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const payload = { articleId: comment.articleId, content: comment.content };
    result.current.mutate(payload);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(addComment).toHaveBeenCalledWith(payload);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: newsKeys.viewer("user-a"),
    });
  });

  it("should edit a comment and refresh the reader's news", async () => {
    vi.mocked(editComment).mockResolvedValueOnce(comment);
    const { result, queryClient } = renderHookTest({
      useHook: () => useEditComment(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate({
      id: comment.id,
      payload: { content: "Corrected text." },
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(editComment).toHaveBeenCalledWith(comment.id, {
      content: "Corrected text.",
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: newsKeys.viewer("user-a"),
    });
  });

  it("should delete a comment and refresh the reader's news", async () => {
    vi.mocked(deleteComment).mockResolvedValueOnce(undefined);
    const { result, queryClient } = renderHookTest({
      useHook: () => useDeleteComment(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate(comment.id);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteComment).toHaveBeenCalledWith(comment.id);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: newsKeys.viewer("user-a"),
    });
  });

  it("should expose a failed deletion", async () => {
    vi.mocked(deleteComment).mockRejectedValueOnce(new Error("Forbidden"));
    const { result } = renderHookTest({ useHook: () => useDeleteComment() });
    result.current.mutate(comment.id);
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
