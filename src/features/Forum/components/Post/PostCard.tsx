import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Separator } from "@/components/ui/separator";
import MemberLink from "@/features/Forum/components/MemberLink";
import type { ForumPost } from "@/features/Forum/types/forum";
import { forumMemberName, isEdited } from "@/features/Forum/utils/memberName";
import UserAvatar from "@/features/User/components/UserAvatar";
import { useNow } from "@/lib/time/useNow";
import { diffForHumans } from "@/lib/utils/helper";
import { resolveStaticUrl } from "@/lib/utils/url";
import { cn } from "@/lib/utils";

interface PostCardProps {
  readonly post: Pick<
    ForumPost,
    "content" | "member" | "createdAt" | "updatedAt"
  >;
  // Ancre du message (`#post-<id>`) ; absente de l'aperçu.
  readonly id?: string;
  // Modifier, supprimer ; absents de l'aperçu.
  readonly actions?: ReactNode;
  readonly isStriped?: boolean;
}

// Un message et son auteur, en deux colonnes comme sur en_develop. Le service
// ne connaît ni l'avatar ni les rôles : l'avatar montre les initiales.
export default function PostCard({
  post,
  id,
  actions,
  isStriped = false,
}: PostCardProps) {
  const { t, i18n } = useTranslation("forum-message");
  const { t: tForum } = useTranslation("forum");
  const locale = i18n.language.startsWith("fr") ? "fr" : "en";
  const now = useNow();
  const author = post.member;
  const username = forumMemberName(author, tForum);
  const userbarUrl = resolveStaticUrl(author?.userbarUrl ?? undefined);

  return (
    <article
      id={id}
      className={cn(
        "grid scroll-mt-24 gap-4 border-b px-4 py-4 last:border-b-0 md:grid-cols-[10rem_1fr]",
        isStriped && "bg-muted/50"
      )}
    >
      <div className="flex flex-row items-center gap-3 md:flex-col md:items-start">
        <div className="min-w-0">
          <p className="wrap-break-word font-semibold">
            <MemberLink member={author} />
          </p>
          {author?.quote && (
            <p className="wrap-break-word text-xs text-muted-foreground">
              {author.quote}
            </p>
          )}
        </div>
        <UserAvatar username={username} />
        {typeof author?.nbPost === "number" && (
          <p className="text-xs text-muted-foreground">
            {t("card.nbPost", { count: author.nbPost })}
          </p>
        )}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {t("card.posted", {
              createdAt: diffForHumans(post.createdAt, now, locale),
            })}
          </p>
          {actions}
        </div>
        <Separator className="my-3 bg-foreground/60" />
        <p className="whitespace-pre-line wrap-break-word">{post.content}</p>
        {isEdited(post.createdAt, post.updatedAt) && (
          <p className="mt-2 text-right text-sm text-muted-foreground">
            {t("card.updated", {
              updatedAt: diffForHumans(post.updatedAt, now, locale),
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
                alt={t("card.userbarAlt", { username })}
                loading="lazy"
                className="mt-2 max-w-full"
              />
            )}
          </>
        )}
      </div>
    </article>
  );
}
