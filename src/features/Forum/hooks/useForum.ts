import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import type {
  ForumPostCreatePayload,
  ForumPostUpdatePayload,
  ForumTopicCreatePayload,
  ForumTopicModerationPayload,
  ForumTopicUpdatePayload,
} from "@/features/Forum/types/forum";
import { forumKeys } from "@/lib/utils/queryKeys";

// Comme sur en_develop.
export const TOPICS_PER_PAGE = 6;
export const POSTS_PER_PAGE = 6;

export const useForumCategories = () =>
  useQuery({
    queryKey: forumKeys.categories(),
    queryFn: ({ signal }) => getCategories(signal),
  });

export const useTopics = (categoryId: string | undefined, page: number) => {
  const params = {
    category: categoryId ?? "",
    page,
    itemsPerPage: TOPICS_PER_PAGE,
  };

  return useQuery({
    queryKey: forumKeys.topics(params),
    queryFn: ({ signal }) => getTopics(params, signal),
    enabled: !!categoryId,
  });
};

export const useTopic = (id: string | undefined) =>
  useQuery({
    queryKey: forumKeys.topic(id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getTopic(id, signal);
    },
    enabled: !!id,
  });

export const usePosts = (topicId: string | undefined, page: number) => {
  const params = { topic: topicId ?? "", page, itemsPerPage: POSTS_PER_PAGE };

  return useQuery({
    queryKey: forumKeys.posts(params),
    queryFn: ({ signal }) => getPosts(params, signal),
    enabled: !!topicId,
  });
};

export const usePost = (id: string | undefined) =>
  useQuery({
    queryKey: forumKeys.post(id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getPost(id, signal);
    },
    enabled: !!id,
  });

// Un sujet ou un message change les compteurs et les derniers messages de
// tout le forum : on relit ce qui en est chargé.
const useInvalidateForum = () => {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: forumKeys.all });
};

export const useAddTopic = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: (payload: ForumTopicCreatePayload) => addTopic(payload),
    onSuccess: invalidate,
  });
};

export const useEditTopic = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ForumTopicUpdatePayload;
    }) => editTopic(id, payload),
    onSuccess: invalidate,
  });
};

export const useMoveTopic = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: ({ id, categoryId }: { id: string; categoryId: string }) =>
      moveTopic(id, { categoryId }),
    onSuccess: invalidate,
  });
};

export const useModerateTopics = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: (payload: ForumTopicModerationPayload) =>
      moderateTopics(payload),
    onSuccess: invalidate,
  });
};

export const useDeleteTopic = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: (id: string) => deleteTopic(id),
    onSuccess: invalidate,
  });
};

// Une vue par ouverture du sujet ; le compteur se relira avec la liste, à son
// prochain affichage.
export const useIncrementTopicView = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => incrementTopicView(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: forumKeys.topicLists() }),
  });
};

export const useAddPost = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: (payload: ForumPostCreatePayload) => addPost(payload),
    onSuccess: invalidate,
  });
};

export const useEditPost = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ForumPostUpdatePayload;
    }) => editPost(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeletePost = () => {
  const invalidate = useInvalidateForum();

  return useMutation({
    mutationFn: (id: string) => deletePost(id),
    onSuccess: invalidate,
  });
};
