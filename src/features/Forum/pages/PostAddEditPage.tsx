import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import PostForm from "@/features/Forum/components/Post/PostForm";
import {
  useForumCategories,
  usePost,
  useTopic,
} from "@/features/Forum/hooks/useForum";
import { findCategory, forumCrumbs } from "@/features/Forum/utils/categoryTree";
import { viewerAuthor } from "@/features/Forum/utils/viewerAuthor";
import { useMyMember } from "@/features/User/hooks/useMember";
import { readPageParam } from "@/lib/utils/pageParam";

// Réponse (`/forum/topic/:id/add`) ou correction d'un message
// (`/forum/topic/:id/edit/:postId`, `?page=` : la page du sujet où il
// s'affiche).
export default function PostAddEditPage() {
  const { id, postId } = useParams<{ id: string; postId: string }>();
  const [searchParams] = useSearchParams();
  const isEditing = postId !== undefined;
  const { t } = useTranslation("forum-message");
  const { t: tForum } = useTranslation("forum");
  const { t: tTopic } = useTranslation("forum-sujet");
  const { setBreadcrumbItems } = useBreadcrumb();
  const userId = useAuthUser()?.id ?? "";
  const topic = useTopic(id);
  const post = usePost(postId);
  const categories = useForumCategories();
  const member = useMyMember();
  const roots = categories.data;
  const categoryId = topic.data?.categoryId;
  const topicTitle = topic.data?.title;
  const pageTitle = isEditing ? t("breadcrumb.edit") : t("breadcrumb.add");

  useEffect(() => {
    const place = roots ? findCategory(roots, categoryId) : undefined;
    setBreadcrumbItems([
      ...forumCrumbs(tForum("title"), place, true),
      ...(topicTitle && id
        ? [
            {
              key: `forum-topic-${id}`,
              title: topicTitle,
              linkProps: { to: `/forum/topic/${id}` },
            },
          ]
        : []),
      { key: "forum-post-form", title: pageTitle, active: true },
    ]);
  }, [
    categoryId,
    id,
    pageTitle,
    roots,
    setBreadcrumbItems,
    tForum,
    topicTitle,
  ]);

  if (topic.isPending || (isEditing && post.isPending)) {
    return <Spinner loading fullscreen />;
  }
  if (topic.isError || (isEditing && !post.data)) {
    return (
      <PageShell>
        <ErrorLoadingCard
          message={
            topic.isError ? tTopic("errors.loadTopic") : t("errors.loadPost")
          }
        />
      </PageShell>
    );
  }

  const action = isEditing
    ? t("helmet.addEdit.actionEdit")
    : t("helmet.addEdit.actionAdd");
  const author = isEditing
    ? (post.data?.member ?? null)
    : viewerAuthor(userId, member.data);

  return (
    <>
      <Helmet>
        <title>
          {t("helmet.addEdit.title", { topic: topic.data.title, action })}
        </title>
        <meta
          name="description"
          content={t("helmet.addEdit.description", { action })}
        />
      </Helmet>

      <PageShell>
        <PageHeader title={pageTitle}>{topic.data.title}</PageHeader>
        {/* Un sujet fermé refuse toute réponse ; ses messages restent corrigeables. */}
        {!isEditing && topic.data.closed ? (
          <p className="text-center text-muted-foreground">
            {tTopic("topic.closed")}
          </p>
        ) : (
          <PostForm
            topicId={topic.data.id}
            author={author}
            post={post.data}
            page={readPageParam(searchParams)}
          />
        )}
      </PageShell>
    </>
  );
}
