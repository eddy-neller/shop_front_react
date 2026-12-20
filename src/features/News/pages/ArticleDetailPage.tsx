import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useLocation, useParams } from "react-router";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import AddItemButton from "@/features/Auth/components/AddItemButton";
import ArticleCard from "@/features/News/components/ArticleCard";
import CommentList from "@/features/News/components/Comment/CommentList";
import { useArticle } from "@/features/News/hooks/useArticles";
import { SubjectType } from "@/lib/utils/ability";
import { truncate } from "@/lib/utils/helper";

// Longueur de la meta description tirée du contenu de l'article.
const META_DESCRIPTION_LENGTH = 160;

export default function ArticleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { hash } = useLocation();
  const { t } = useTranslation("news");
  const { t: tComment } = useTranslation("news-comment");
  const { setBreadcrumbItems } = useBreadcrumb();
  const { data: article, isPending, isError } = useArticle(id);
  const articleTitle = article?.title;
  const isLoaded = article !== undefined;

  useEffect(() => {
    setBreadcrumbItems([
      { key: "news", title: t("title"), linkProps: { to: "/news" } },
      ...(articleTitle
        ? [{ key: "news-article", title: articleTitle, active: true }]
        : []),
    ]);
  }, [articleTitle, setBreadcrumbItems, t]);

  // Le lien « N commentaires » de la liste mène aux commentaires (#comments),
  // rendus seulement une fois l'article chargé.
  useEffect(() => {
    if (isLoaded && hash === "#comments") {
      document.getElementById("comments")?.scrollIntoView?.({
        behavior: "smooth",
      });
    }
  }, [hash, isLoaded]);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) {
    return (
      <PageShell className="py-8">
        <ErrorLoadingCard message={t("errors.loadArticle")} />
      </PageShell>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("helmet.detail.title", { title: article.title })}</title>
        <meta
          name="description"
          content={truncate(article.content, META_DESCRIPTION_LENGTH)}
        />
      </Helmet>

      <PageShell className="py-8">
        <div className="mx-auto flex max-w-4xl flex-col gap-8">
          <ArticleCard article={article} isDetail />
          {/* Un commentaire ne s'écrit que sous un article publié. */}
          {article.published !== false && (
            <AddItemButton
              permission={SubjectType.NEWS_COMMENT}
              to={`/news/${article.id}/add`}
              buttonText={tComment("actions.addComment.button")}
              message={tComment("actions.addComment.message")}
            />
          )}
          <section
            id="comments"
            aria-label={tComment("comments.label")}
            className="scroll-mt-24"
          >
            <CommentList articleId={article.id} />
          </section>
        </div>
      </PageShell>
    </>
  );
}
