import type { ReactNode } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Separator } from "@/components/ui/separator";
import UserAvatar from "@/features/User/components/UserAvatar";
import type { NewsComment } from "@/features/News/types/news";
import { isEdited } from "@/features/News/utils/isEdited";
import { useNow } from "@/lib/time/useNow";
import { diffForHumans } from "@/lib/utils/helper";
import { resolveStaticUrl } from "@/lib/utils/url";
import { cn } from "@/lib/utils";

interface CommentCardProps {
  readonly comment: Pick<
    NewsComment,
    "content" | "member" | "createdAt" | "updatedAt"
  >;
  // Boutons de modification et de suppression ; absents de l'aperçu.
  readonly actions?: ReactNode;
  readonly isStriped?: boolean;
}

// Un commentaire et son auteur, en deux colonnes comme sur en_develop. Le
// service ne connaît ni l'avatar ni les rôles : l'avatar montre les initiales.
export default function CommentCard({
  comment,
  actions,
  isStriped = false,
}: CommentCardProps) {
  const { t, i18n } = useTranslation("news-comment");
  const locale = i18n.language.startsWith("fr") ? "fr" : "en";
  const now = useNow();
  const author = comment.member;
  // Compte supprimé, ou profil pas encore arrivé dans le service.
  const username = author
    ? (author.username ?? t("comment.anonymousAuthor"))
    : t("comment.unknownAuthor");
  const userbarUrl = resolveStaticUrl(author?.userbarUrl ?? undefined);

  return (
    <div
      className={cn(
        "grid gap-4 border-b px-4 py-4 md:grid-cols-[10rem_1fr]",
        isStriped && "bg-muted/50"
      )}
    >
      <div className="flex flex-row items-center gap-3 md:flex-col md:items-start">
        <div className="min-w-0">
          <p className="wrap-break-word font-semibold text-primary">
            {author ? (
              <Link
                to={`/public-profile/${author.userAccountId}`}
                className="hover:underline"
              >
                {username}
              </Link>
            ) : (
              username
            )}
          </p>
          {author?.quote && (
            <p className="wrap-break-word text-xs text-muted-foreground">
              {author.quote}
            </p>
          )}
        </div>
        <UserAvatar username={username} />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {t("comment.posted", {
              createdAt: diffForHumans(comment.createdAt, now, locale),
            })}
          </p>
          {actions}
        </div>
        <Separator className="my-3 bg-gray-800" />
        <p className="whitespace-pre-line wrap-break-word">{comment.content}</p>
        {isEdited(comment.createdAt, comment.updatedAt) && (
          <p className="mt-2 text-right text-sm text-muted-foreground">
            {t("comment.updated", {
              updatedAt: diffForHumans(comment.updatedAt, now, locale),
            })}
          </p>
        )}
        {(author?.signature || userbarUrl) && (
          <>
            <Separator className="my-3" />
            {author?.signature && (
              <p className="wrap-break-word text-sm text-muted-foreground">
                {author.signature}
              </p>
            )}
            {userbarUrl && (
              <img
                src={userbarUrl}
                alt={t("comment.userbarAlt", { username })}
                loading="lazy"
                className="mt-2 max-w-full"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
