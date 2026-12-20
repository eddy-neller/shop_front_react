import { useQuery } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { getArticle, getArticles } from "@/features/News/lib/api/articles";
import { newsKeys } from "@/lib/utils/queryKeys";

export const ARTICLES_PER_PAGE = 6;

// Articles publiés, les plus récents d'abord, comme sur en_develop.
export const useArticles = (page: number, itemsPerPage = ARTICLES_PER_PAGE) => {
  const userId = useAuthUser()?.id;
  const params = {
    page,
    itemsPerPage,
    order: { createdAt: "desc" as const },
    published: true,
  };

  return useQuery({
    queryKey: newsKeys.articles(userId, params),
    queryFn: ({ signal }) => getArticles(params, signal),
  });
};

export const useArticle = (id: string | undefined) => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: newsKeys.article(userId, id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getArticle(id, signal);
    },
    enabled: !!id,
  });
};
