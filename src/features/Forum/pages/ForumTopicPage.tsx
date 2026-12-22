import { useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { Lock } from "lucide-react";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import AddItemButton from "@/features/Auth/components/AddItemButton";
import ForumPerms from "@/features/Forum/components/ForumPerms";
import PostList from "@/features/Forum/components/Post/PostList";
import {
  useForumCategories,
  useIncrementTopicView,
  useTopic,
} from "@/features/Forum/hooks/useForum";
import { findCategory, forumCrumbs } from "@/features/Forum/utils/categoryTree";
import { SubjectType } from "@/lib/utils/ability";

// Un sujet et ses messages. L'ouverture compte une vue.
export default function ForumTopicPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation("forum-sujet");
  const { t: tForum } = useTranslation("forum");
  const { setBreadcrumbItems } = useBreadcrumb();
  const { data: topic, isPending, isError } = useTopic(id);
  const categories = useForumCategories();
  const { mutate: countView } = useIncrementTopicView();
  const countedIdRef = useRef<string | null>(null);
  const roots = categories.data;
  const categoryId = topic?.categoryId;
  const topicTitle = topic?.title;

  useEffect(() => {
    const place = roots ? findCategory(roots, categoryId) : undefined;
    setBreadcrumbItems([
      ...forumCrumbs(tForum("title"), place, true),
      ...(topicTitle && id
        ? [{ key: `forum-topic-${id}`, title: topicTitle, active: true }]
        : []),
    ]);
  }, [categoryId, id, roots, setBreadcrumbItems, tForum, topicTitle]);

  // Une vue par sujet ouvert, comme sur en_develop.
  useEffect(() => {
    if (id && topicTitle !== undefined && countedIdRef.current !== id) {
      countedIdRef.current = id;
      countView(id);
    }
  }, [countView, id, topicTitle]);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) {
    return (
      <PageShell>
        <ErrorLoadingCard message={t("errors.loadTopic")} />
      </PageShell>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("helmet.topic.title", { title: topic.title })}</title>
        <meta name="description" content={topic.title} />
      </Helmet>

      <PageShell>
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <h1 className="text-center text-3xl font-bold wrap-break-word text-foreground">
            {topic.title}
          </h1>
          {topic.closed ? (
            <p className="flex items-center justify-center gap-2 text-muted-foreground">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {t("topic.closed")}
            </p>
          ) : (
            <AddItemButton
              permission={SubjectType.FORUM_POST}
              to={`/forum/topic/${topic.id}/add`}
              buttonText={t("topic.addAnswer.label")}
              message={t("topic.addAnswer.message")}
            />
          )}
          <PostList topic={topic} />
          <div className="flex justify-end">
            <ForumPerms />
          </div>
        </div>
      </PageShell>
    </>
  );
}
