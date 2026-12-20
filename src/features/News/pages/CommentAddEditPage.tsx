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
import CommentForm from "@/features/News/components/Comment/CommentForm";
import { useArticle } from "@/features/News/hooks/useArticles";
import { useComment } from "@/features/News/hooks/useComments";
import type { NewsCommentAuthor } from "@/features/News/types/news";
import { useMyMember } from "@/features/User/hooks/useMember";

// Ajout (`/news/:id/add`) ou correction (`/news/:id/edit/:commentId`) d'un commentaire.
export default function CommentAddEditPage() {
  const { id, commentId } = useParams<{ id: string; commentId: string }>();
  const isEditing = commentId !== undefined;
  const { t } = useTranslation("news-comment");
  const { setBreadcrumbItems } = useBreadcrumb();
  const userId = useAuthUser()?.id;
  const {
    data: article,
    isPending: isArticlePending,
    isError: isArticleError,
  } = useArticle(id);
  const comment = useComment(commentId);
  // Le profil n'illustre que l'aperçu d'un nouveau commentaire : le formulaire
  // ne l'attend pas, et s'en passe s'il manque (membre pas encore provisionné).
  const member = useMyMember();
  const articleTitle = article?.title;
  const action = isEditing ? t("addEdit.actionEdit") : t("addEdit.actionAdd");
  const pageTitle = isEditing
    ? t("addEdit.breadcrumbEdit")
    : t("addEdit.breadcrumbAdd");

  useEffect(() => {
    setBreadcrumbItems([
      { key: "news", title: t("title"), linkProps: { to: "/news" } },
      ...(articleTitle && id
        ? [
            {
              key: "news-article",
              title: articleTitle,
              linkProps: { to: `/news/${id}` },
            },
          ]
        : []),
      { key: "news-comment-form", title: pageTitle, active: true },
    ]);
  }, [articleTitle, id, pageTitle, setBreadcrumbItems, t]);

  if (isArticlePending || (isEditing && comment.isLoading)) {
    return <Spinner loading fullscreen />;
  }

  if (isArticleError || (isEditing && !comment.data)) {
    return (
      <PageShell className="py-8">
        <ErrorLoadingCard
          message={
            isArticleError ? t("errors.loadArticle") : t("errors.loadComment")
          }
        />
      </PageShell>
    );
  }

  const author: NewsCommentAuthor | null = isEditing
    ? (comment.data?.member ?? null)
    : {
        userAccountId: userId ?? "",
        username: member.data?.username ?? null,
        quote: member.data?.quote ?? null,
        signature: member.data?.signature ?? null,
        userbarUrl: member.data?.userbarUrl ?? null,
      };

  return (
    <>
      <Helmet>
        <title>
          {t("addEdit.helmetTitle", { article: article.title, action })}
        </title>
        <meta
          name="description"
          content={t("addEdit.helmetDescription", { action })}
        />
      </Helmet>

      <PageShell className="py-8">
        <PageHeader title={pageTitle}>{article.title}</PageHeader>
        <CommentForm
          articleId={article.id}
          author={author}
          comment={comment.data}
        />
      </PageShell>
    </>
  );
}
