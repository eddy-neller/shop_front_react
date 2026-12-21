import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Forum/__tests__/fixtures/categories.json";
import rawTopics from "@/features/Forum/__tests__/fixtures/topics.json";
import rawTopic from "@/features/Forum/__tests__/fixtures/topic.json";
import rawPosts from "@/features/Forum/__tests__/fixtures/posts.json";
import rawPost from "@/features/Forum/__tests__/fixtures/post.json";
import type {
  ForumCategory,
  ForumPost,
  ForumTopic,
} from "@/features/Forum/types/forum";

vi.mock("@/lib/api/httpClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

import {
  addPost,
  addTopic,
  deletePost,
  deleteTopic,
  editPost,
  editTopic,
  getCategories,
  getPost,
  getPosts,
  getTopic,
  getTopics,
  incrementTopicView,
  moderateTopics,
  moveTopic,
} from "@/features/Forum/lib/api/forum";

const mockGet = httpClient.get as Mock;
const mockPost = httpClient.post as Mock;
const mockPatch = httpClient.patch as Mock;
const mockDelete = httpClient.delete as Mock;
const categories = rawCategories as ForumCategory[];
const topics = rawTopics as ForumTopic[];
const topic = rawTopic as ForumTopic;
const posts = rawPosts as ForumPost[];
const post = rawPost as ForumPost;
const pageHeaders = { "x-total-count": "8", "x-total-pages": "2" };
const mergePatch = {
  headers: { "Content-Type": "application/merge-patch+json" },
};

describe("forum API", () => {
  it("should read the category tree", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(categories));

    await expect(getCategories()).resolves.toEqual(categories);
    expect(mockGet).toHaveBeenCalledWith("/community/forum/categories", {
      signal: undefined,
    });
  });

  it("should read a page of topics with its pagination headers", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(topics, 200, "OK", pageHeaders)
    );
    const params = { category: "c1", page: 2, itemsPerPage: 6 };

    await expect(getTopics(params)).resolves.toEqual({
      items: topics,
      totalItems: 8,
      totalPages: 2,
    });
    expect(mockGet).toHaveBeenCalledWith("/community/forum/topics", {
      params,
      signal: undefined,
    });
  });

  it("should read a topic", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(topic));

    await expect(getTopic(topic.id)).resolves.toEqual(topic);
    expect(mockGet).toHaveBeenCalledWith(
      `/community/forum/topics/${topic.id}`,
      { signal: undefined }
    );
  });

  it("should write the topics", async () => {
    mockPost.mockResolvedValue(makeAxiosResponse(topic));
    mockPatch.mockResolvedValue(makeAxiosResponse(topic));
    mockDelete.mockResolvedValue(makeAxiosResponse(null, 204));
    const payload = { categoryId: "c1", title: "Title", content: "Content" };

    await addTopic(payload);
    await editTopic("t1", { title: "New title" });
    await moveTopic("t1", { categoryId: "c2" });
    await moderateTopics({ action: "close", topics: ["t1", "t2"] });
    await incrementTopicView("t1");
    await deleteTopic("t1");

    expect(mockPost).toHaveBeenCalledWith("/community/forum/topics", payload);
    expect(mockPatch).toHaveBeenCalledWith(
      "/community/forum/topics/t1",
      { title: "New title" },
      mergePatch
    );
    expect(mockPatch).toHaveBeenCalledWith(
      "/community/forum/topics/t1/move",
      { categoryId: "c2" },
      mergePatch
    );
    expect(mockPost).toHaveBeenCalledWith("/community/forum/topics/moderate", {
      action: "close",
      topics: ["t1", "t2"],
    });
    expect(mockPatch).toHaveBeenCalledWith(
      "/community/forum/topics/t1/increment",
      undefined,
      mergePatch
    );
    expect(mockDelete).toHaveBeenCalledWith("/community/forum/topics/t1");
  });

  it("should read the posts of a topic", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(posts, 200, "OK", pageHeaders)
    );
    const params = { topic: "t1", page: 1, itemsPerPage: 6 };

    await expect(getPosts(params)).resolves.toEqual({
      items: posts,
      totalItems: 8,
      totalPages: 2,
    });
    expect(mockGet).toHaveBeenCalledWith("/community/forum/posts", {
      params,
      signal: undefined,
    });
  });

  it("should read and write the posts", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(post));
    mockPost.mockResolvedValueOnce(makeAxiosResponse(post));
    mockPatch.mockResolvedValueOnce(makeAxiosResponse(post));
    mockDelete.mockResolvedValueOnce(makeAxiosResponse(null, 204));

    await expect(getPost(post.id)).resolves.toEqual(post);
    await addPost({ topicId: "t1", content: "Hello" });
    await editPost("p1", { content: "Hello again" });
    await deletePost("p1");

    expect(mockGet).toHaveBeenCalledWith(`/community/forum/posts/${post.id}`, {
      signal: undefined,
    });
    expect(mockPost).toHaveBeenCalledWith("/community/forum/posts", {
      topicId: "t1",
      content: "Hello",
    });
    expect(mockPatch).toHaveBeenCalledWith(
      "/community/forum/posts/p1",
      { content: "Hello again" },
      mergePatch
    );
    expect(mockDelete).toHaveBeenCalledWith("/community/forum/posts/p1");
  });
});
