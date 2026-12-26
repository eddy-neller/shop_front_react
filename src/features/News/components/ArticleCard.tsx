import { Link } from "react-router";
import { MessageSquare } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type {
  NewsArticle,
  NewsArticleSummary,
} from "@/features/News/types/news";
import { useNow } from "@/lib/time/useNow";
import { diffForHumans } from "@/lib/utils/helper";
import { resolveStaticUrl } from "@/lib/utils/url";
import { isEdited } from "@/features/News/utils/isEdited";

type ArticleCardProps =
  | {
      readonly article: NewsArticleSummary;
      readonly isDetail?: false;
      // h3 sous une section déjà titrée (l'accueil).
      readonly headingLevel?: "h2" | "h3";
    }
  | { readonly article: NewsArticle; readonly isDetail: true };

// Carte d'un article, dans la liste (liens vers le détail) ou en détail (avec
// son contenu), comme la carte unique d'en_develop.
export default function ArticleCard(props: ArticleCardProps) {
  const { article } = props;
  const { t, i18n } = useTranslation("news");
  const locale = i18n.language.startsWith("fr") ? "fr" : "en";
  const now = useNow();
  const Heading = props.isDetail ? "h1" : (props.headingLevel ?? "h2");
  const imageUrl = resolveStaticUrl(article.imageUrl ?? undefined);
  const detailPath = `/news/${article.id}`;
  const comments = t("card.comments", { count: article.nbComment });
  const image = imageUrl && (
    <img
      src={imageUrl}
      alt={props.isDetail ? article.title : ""}
      loading="lazy"
      className="mx-auto max-h-[480px] rounded-md border object-contain"
    />
  );

  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-2 space-y-0">
        <Heading className="wrap-break-word text-xl font-bold text-foreground">
          {props.isDetail ? (
            article.title
          ) : (
            <Link to={detailPath} className="hover:underline">
              {article.title}
            </Link>
          )}
        </Heading>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <p>
            <Trans
              t={t}
              i18nKey="card.byAuthorAt"
              components={{
                // Le pseudo mène au profil public, sauf compte supprimé.
                0: article.member ? (
                  <Link
                    to={`/public-profile/${article.member.userAccountId}`}
                    className="font-medium text-muted-foreground hover:underline"
                  />
                ) : (
                  <span className="font-medium text-muted-foreground" />
                ),
              }}
              values={{
                // Compte supprimé, ou pseudo pas encore arrivé dans le service.
                author: article.member
                  ? (article.member.username ?? t("card.anonymousAuthor"))
                  : t("card.unknownAuthor"),
                createdAt: diffForHumans(article.createdAt, now, locale),
              }}
            />
          </p>
          <p className="inline-flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            {props.isDetail ? (
              comments
            ) : (
              <Link to={`${detailPath}#comments`} className="hover:underline">
                {comments}
              </Link>
            )}
          </p>
        </div>
        {article.published === false && (
          <p
            role="status"
            className="text-sm font-medium text-amber-700 dark:text-amber-400"
          >
            {t("card.pending")}
          </p>
        )}
      </CardHeader>
      {(image || props.isDetail) && (
        <CardContent className="space-y-4">
          {image &&
            (props.isDetail ? (
              image
            ) : (
              // Le titre porte déjà le lien : l'image en double est masquée aux lecteurs d'écran.
              <Link to={detailPath} tabIndex={-1} aria-hidden="true">
                {image}
              </Link>
            ))}
          {props.isDetail && (
            <>
              <p className="whitespace-pre-line wrap-break-word leading-relaxed text-muted-foreground">
                {props.article.content}
              </p>
              {isEdited(article.createdAt, props.article.updatedAt) && (
                <p className="text-sm text-muted-foreground">
                  {t("card.lastUpdated", {
                    updatedAt: diffForHumans(
                      props.article.updatedAt,
                      now,
                      locale
                    ),
                  })}
                </p>
              )}
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
}
