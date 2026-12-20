import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  addComment,
  deleteComment,
  editComment,
  getComment,
  getComments,
} from "@/features/News/lib/api/comments";
import type {
  NewsCommentCreatePayload,
  NewsCommentUpdatePayload,
} from "@/features/News/types/news";
import { newsKeys } from "@/lib/utils/queryKeys";

export const COMMENTS_PER_PAGE = 6;

export const useComments = (articleId: string | undefined, page: number) => {
  const userId = useAuthUser()?.id;
  const params = {
    article: articleId ?? "",
    page,
    itemsPerPage: COMMENTS_PER_PAGE,
  };

  return useQuery({
    queryKey: newsKeys.comments(userId, params),
    queryFn: ({ signal }) => getComments(params, signal),
    enabled: !!articleId,
  });
};

export const useComment = (id: string | undefined) => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: newsKeys.comment(userId, id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getComment(id, signal);
    },
    enabled: !!id && !!userId,
  });
};

// Un commentaire change la liste et le compteur de l'article : on relit tout
// ce que le lecteur courant a chargé des actualités.
const useInvalidateNews = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUser()?.id;

  return () =>
    queryClient.invalidateQueries({ queryKey: newsKeys.viewer(userId) });
};

export const useAddComment = () => {
  const invalidate = useInvalidateNews();

  return useMutation({
    mutationFn: (payload: NewsCommentCreatePayload) => addComment(payload),
    onSuccess: invalidate,
  });
};

export const useEditComment = () => {
  const invalidate = useInvalidateNews();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: NewsCommentUpdatePayload;
    }) => editComment(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteComment = () => {
  const invalidate = useInvalidateNews();

  return useMutation({
    mutationFn: (id: string) => deleteComment(id),
    onSuccess: invalidate,
  });
};
