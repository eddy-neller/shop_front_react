import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import PostActions from "@/features/Forum/components/Post/PostActions";
import PostCard from "@/features/Forum/components/Post/PostCard";
import {
  POSTS_PER_PAGE,
  useDeletePost,
  usePosts,
} from "@/features/Forum/hooks/useForum";
import type { ForumPost, ForumTopic } from "@/features/Forum/types/forum";
import { lastPage } from "@/features/Forum/utils/categoryTree";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";
import { useConfirm } from "@/contexts/ConfirmContext";

interface PostListProps {
  readonly topic: ForumTopic;
}

// Messages d'un sujet, l'initial d'abord ; la page vit dans l'URL
// (`?page=2`, ou `?page=last` depuis un lien vers le dernier message).
export default function PostList({ topic }: PostListProps) {
  const { t } = useTranslation("forum-message");
  const confirm = useConfirm();
  const { hash } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const page =
    searchParams.get("page") === "last"
      ? lastPage(topic.nbPost, POSTS_PER_PAGE)
      : readPageParam(searchParams);
  const { data, isPending, isFetching, isError } = usePosts(topic.id, page);
  const deleteMutation = useDeletePost();
  const isLoaded = data !== undefined;

  // Les liens « dernier message » mènent à son ancre (#post-<id>), rendue
  // une fois la page chargée.
  useEffect(() => {
    if (isLoaded && hash.startsWith("#post-")) {
      document.getElementById(hash.slice(1))?.scrollIntoView?.({
        behavior: "smooth",
      });
    }
  }, [hash, isLoaded]);

  const handleDelete = async (post: ForumPost) => {
    const confirmed = await confirm({
      title: t("delete.confirm"),
      confirmLabel: t("card.delete"),
      destructive: true,
    });
    if (!confirmed) return;

    deleteMutation.mutate(post.id, {
      onSuccess: () => toast.success(t("delete.success")),
      onError: () => toast.error(t("delete.error")),
    });
  };

  if (isPending) return <Spinner loading={isPending} />;
  if (isError) return <ErrorLoadingCard message={t("errors.loadPosts")} />;

  if (isPastLastPage(page, data.totalPages)) {
    return (
      <LastPageRedirect totalPages={data.totalPages} isFetching={isFetching} />
    );
  }

  const pagination = (
    <Paginate
      currentPage={page}
      pageCount={data.totalPages}
      onPageChange={(nextPage) =>
        setSearchParams((params) => setPageParam(params, nextPage))
      }
      previousLabel={t("posts.previous")}
      nextLabel={t("posts.next")}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {pagination}
      {/* `overflow-clip` et non `overflow-hidden` : un conteneur `hidden`
          défile, et le navigateur alignerait l'ancre d'un message sur son
          bord à lui, sous l'en-tête fixe, au lieu de garder son
          `scroll-mt-24`. */}
      <div className="overflow-clip rounded-xl border bg-card">
        <div
          aria-hidden="true"
          className="hidden border-b bg-muted px-4 py-3 text-sm font-bold md:grid md:grid-cols-[10rem_1fr] md:gap-4"
        >
          <span>{t("posts.headers.author")}</span>
          <span>{t("posts.headers.answers")}</span>
        </div>
        <ul aria-label={t("posts.label")}>
          {data.items.map((post, index) => (
            <li key={post.id}>
              <PostCard
                id={`post-${post.id}`}
                post={post}
                isStriped={index % 2 === 0}
                actions={
                  <PostActions
                    post={post}
                    categoryId={topic.categoryId}
                    page={page}
                    onDelete={handleDelete}
                    isDeleting={
                      deleteMutation.isPending &&
                      deleteMutation.variables === post.id
                    }
                  />
                }
              />
            </li>
          ))}
        </ul>
      </div>
      {pagination}
    </div>
  );
}
