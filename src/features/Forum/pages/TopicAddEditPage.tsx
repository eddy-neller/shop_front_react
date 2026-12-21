import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import TopicForm from "@/features/Forum/components/Topic/TopicForm";
import { useForumCategories, useTopic } from "@/features/Forum/hooks/useForum";
import { findCategory, forumCrumbs } from "@/features/Forum/utils/categoryTree";
import { viewerAuthor } from "@/features/Forum/utils/viewerAuthor";
import { useMyMember } from "@/features/User/hooks/useMember";

// Nouveau sujet (`/forum/category/:id/add`) ou correction
// (`/forum/category/:id/edit/:topicId`) : titre et message initial.
export default function TopicAddEditPage() {
  const { id, topicId } = useParams<{ id: string; topicId: string }>();
  const isEditing = topicId !== undefined;
  const { t } = useTranslation("forum-sujet");
  const { t: tForum } = useTranslation("forum");
  const { setBreadcrumbItems } = useBreadcrumb();
  const userId = useAuthUser()?.id ?? "";
  const categories = useForumCategories();
  const topic = useTopic(topicId);
  // Le profil n'illustre que l'aperçu : le formulaire ne l'attend pas.
  const member = useMyMember();
  const roots = categories.data;
  const pageTitle = isEditing ? t("breadcrumb.edit") : t("breadcrumb.add");

  useEffect(() => {
    const place = roots ? findCategory(roots, id) : undefined;
    setBreadcrumbItems([
      ...forumCrumbs(tForum("title"), place, true),
      { key: "forum-topic-form", title: pageTitle, active: true },
    ]);
  }, [id, pageTitle, roots, setBreadcrumbItems, tForum]);

  if (categories.isPending || (isEditing && topic.isPending)) {
    return <Spinner loading fullscreen />;
  }

  const place = roots ? findCategory(roots, id) : undefined;
  if (!place || (isEditing && !topic.data)) {
    return (
      <PageShell>
        <ErrorLoadingCard
          message={
            place ? t("errors.loadTopic") : tForum("errors.loadCategory")
          }
        />
      </PageShell>
    );
  }

  const action = isEditing
    ? t("helmet.addEdit.actionEdit")
    : t("helmet.addEdit.actionAdd");
  const author = isEditing
    ? (topic.data?.initialPost?.member ?? null)
    : viewerAuthor(userId, member.data);

  return (
    <>
      <Helmet>
        <title>
          {t("helmet.addEdit.title", {
            category: place.category.name,
            action,
          })}
        </title>
        <meta
          name="description"
          content={t("helmet.addEdit.description", { action })}
        />
      </Helmet>

      <PageShell>
        <PageHeader title={pageTitle}>{place.category.name}</PageHeader>
        <TopicForm
          categoryId={place.category.id}
          author={author}
          topic={topic.data}
        />
      </PageShell>
    </>
  );
}
