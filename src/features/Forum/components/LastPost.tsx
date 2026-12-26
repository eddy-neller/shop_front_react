import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import MemberLink from "@/features/Forum/components/MemberLink";
import type { ForumMember } from "@/features/Forum/types/forum";
import { useNow } from "@/lib/time/useNow";
import { diffForHumans } from "@/lib/utils/helper";

interface LastPostProps {
  readonly lastPost:
    | { id: string; createdAt: string; member?: ForumMember | null }
    | null
    | undefined;
  // La page du sujet qui le montre.
  readonly to: string;
  // Le sujet du message, sous une catégorie.
  readonly topicTitle?: string;
}

// Date du dernier message, vers lui, et son auteur.
export default function LastPost({ lastPost, to, topicTitle }: LastPostProps) {
  const { t, i18n } = useTranslation("forum");
  const locale = i18n.language.startsWith("fr") ? "fr" : "en";
  const now = useNow();

  if (!lastPost) {
    return (
      <span className="text-sm text-muted-foreground">
        {t("lastPost.none")}
      </span>
    );
  }

  return (
    <div className="text-sm">
      <Link
        to={`${to}#post-${lastPost.id}`}
        className="text-primary hover:underline"
      >
        {diffForHumans(lastPost.createdAt, now, locale)}
      </Link>
      {topicTitle && (
        <p className="truncate text-muted-foreground">
          {t("lastPost.in", { title: topicTitle })}
        </p>
      )}
      <p>
        {t("lastPost.by")} <MemberLink member={lastPost.member} />
      </p>
    </div>
  );
}
