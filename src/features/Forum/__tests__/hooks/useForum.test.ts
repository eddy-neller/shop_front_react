import { waitFor } from "@testing-library/react";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawCategories from "@/features/Forum/__tests__/fixtures/categories.json";
import rawTopics from "@/features/Forum/__tests__/fixtures/topics.json";
import rawPosts from "@/features/Forum/__tests__/fixtures/posts.json";
import rawPost from "@/features/Forum/__tests__/fixtures/post.json";
import type {
  ForumCategory,
  ForumPost,
  ForumTopic,
} from "@/features/Forum/types/forum";
import { forumKeys } from "@/lib/utils/queryKeys";

vi.mock("@/features/Forum/lib/api/forum", () => ({
  getCategories: vi.fn(),
  getTopics: vi.fn(),
  getTopic: vi.fn(),
  getPosts: vi.fn(),
  getPost: vi.fn(),
  addTopic: vi.fn(),
  editTopic: vi.fn(),
  moveTopic: vi.fn(),
  moderateTopics: vi.fn(),
  deleteTopic: vi.fn(),
  incrementTopicView: vi.fn(),
  addPost: vi.fn(),
  editPost: vi.fn(),
  deletePost: vi.fn(),
}));

import {
  addPost,
  getCategories,
  getPosts,
  getTopics,
  incrementTopicView,
  moderateTopics,
} from "@/features/Forum/lib/api/forum";
import {
  POSTS_PER_PAGE,
  TOPICS_PER_PAGE,
  useAddPost,
  useForumCategories,
  useIncrementTopicView,
  useModerateTopics,
  usePosts,
  useTopics,
} from "@/features/Forum/hooks/useForum";

const categories = rawCategories as ForumCategory[];
const topics = rawTopics as ForumTopic[];
const posts = rawPosts as ForumPost[];
const post = rawPost as ForumPost;

describe("useForum", () => {
  describe("useForumCategories", () => {
    it("should load the category tree under its key", async () => {
      vi.mocked(getCategories).mockResolvedValueOnce(categories);
      const { result, queryClient } = renderHookTest({
        useHook: () => useForumCategories(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(categories);
      expect(queryClient.getQueryData(forumKeys.categories())).toEqual(
        categories
      );
    });

    it("should expose the loading error", async () => {
      vi.mocked(getCategories).mockRejectedValueOnce(new Error("Failed"));
      const { result } = renderHookTest({
        useHook: () => useForumCategories(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
    });
  });

  describe("useTopics", () => {
    it("should load a page of topics of the category", async () => {
      const page = { items: topics, totalItems: 2, totalPages: 1 };
      vi.mocked(getTopics).mockResolvedValueOnce(page);
      const { result } = renderHookTest({ useHook: () => useTopics("c1", 2) });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(getTopics).toHaveBeenCalledWith(
        { category: "c1", page: 2, itemsPerPage: TOPICS_PER_PAGE },
        expect.any(AbortSignal)
      );
      expect(result.current.data).toEqual(page);
    });

    it("should wait for a category", () => {
      const { result } = renderHookTest({
        useHook: () => useTopics(undefined, 1),
      });

      expect(result.current.fetchStatus).toBe("idle");
      expect(getTopics).not.toHaveBeenCalled();
    });
  });

  describe("usePosts", () => {
    it("should load a page of posts of the topic", async () => {
      const page = { items: posts, totalItems: 3, totalPages: 1 };
      vi.mocked(getPosts).mockResolvedValueOnce(page);
      const { result } = renderHookTest({ useHook: () => usePosts("t1", 1) });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(getPosts).toHaveBeenCalledWith(
        { topic: "t1", page: 1, itemsPerPage: POSTS_PER_PAGE },
        expect.any(AbortSignal)
      );
    });
  });

  describe("mutations", () => {
    it("should refresh the whole forum after a moderation", async () => {
      vi.mocked(moderateTopics).mockResolvedValueOnce(undefined);
      const { result, queryClient } = renderHookTest({
        useHook: () => useModerateTopics(),
      });
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate({ action: "pin", topics: ["t1"] });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(moderateTopics).toHaveBeenCalledWith({
        action: "pin",
        topics: ["t1"],
      });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: forumKeys.all });
    });

    it("should refresh the whole forum after a reply", async () => {
      vi.mocked(addPost).mockResolvedValueOnce(post);
      const { result, queryClient } = renderHookTest({
        useHook: () => useAddPost(),
      });
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate({ topicId: "t1", content: "Hello" });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: forumKeys.all });
    });

    it("should refresh the topic lists after a view", async () => {
      vi.mocked(incrementTopicView).mockResolvedValueOnce(undefined);
      const { result, queryClient } = renderHookTest({
        useHook: () => useIncrementTopicView(),
      });
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate("t1");

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(incrementTopicView).toHaveBeenCalledWith("t1");
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: forumKeys.topicLists(),
      });
    });

    it("should expose a failed reply", async () => {
      vi.mocked(addPost).mockRejectedValueOnce(new Error("Failed"));
      const { result, queryClient } = renderHookTest({
        useHook: () => useAddPost(),
      });
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate({ topicId: "t1", content: "Hello" });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(invalidateSpy).not.toHaveBeenCalled();
    });
  });
});
