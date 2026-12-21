import type { ReactNode } from "react";
import { Link } from "react-router";
import { Lock, MessageSquare, Pin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Checkbox } from "@/components/ui/checkbox";
import { Can } from "@/contexts/AbilityContext";
import LastPost from "@/features/Forum/components/LastPost";
import MemberLink from "@/features/Forum/components/MemberLink";
import type { ForumTopic } from "@/features/Forum/types/forum";
import { Action, SubjectType } from "@/lib/utils/ability";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";
import { cn } from "@/lib/utils";

interface TopicRowProps {
  readonly topic: ForumTopic;
  readonly isStriped: boolean;
  // Case de la sélection, montrée aux seuls modérateurs.
  readonly selection: { checked: boolean; onToggle: () => void };
  // Modifier, déplacer, supprimer.
  readonly actions?: ReactNode;
}

export default function TopicRow({
  topic,
  isStriped,
  selection,
  actions,
}: TopicRowProps) {
  const { t } = useTranslation("forum-sujet");
  const StateIcon = topic.closed ? Lock : MessageSquare;

  return (
    <li
      className={cn(
        "grid gap-2 border-b px-4 py-3 last:border-b-0 md:grid-cols-[1fr_6rem_6rem_12rem] md:items-center md:gap-3",
        isStriped && "bg-muted/50"
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <Can I={Action.MODERATE} a={SubjectType.FORUM_TOPIC}>
          <Checkbox
            checked={selection.checked}
            onCheckedChange={selection.onToggle}
            aria-label={t("topicCard.select", { title: topic.title })}
            className="mt-1"
          />
        </Can>
        <StateIcon
          className={cn(
            "mt-0.5 h-5 w-5 shrink-0",
            topic.closed ? "text-muted-foreground" : "text-primary"
          )}
          aria-label={
            topic.closed ? t("topicCard.closed") : t("topicCard.open")
          }
          role="img"
        />
        <div className="min-w-0 grow">
          <p className="flex flex-wrap items-center gap-1">
            {topic.pinned && (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600 dark:text-amber-400">
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                {t("topicCard.pinned")}
              </span>
            )}
            <Link
              to={`/forum/topic/${topic.id}`}
              className="font-semibold text-primary hover:underline"
            >
              {coupeMot(supRepLettre(topic.title), 15)}
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            {t("topicCard.by")} <MemberLink member={topic.member} />
          </p>
        </div>
        {actions}
      </div>
      <p className="text-sm md:text-center">
        <span className="md:sr-only">{t("topics.headers.answers")} : </span>
        {/* Les réponses, sans le message initial. */}
        <span className="font-semibold">{Math.max(0, topic.nbPost - 1)}</span>
      </p>
      <p className="text-sm md:text-center">
        <span className="md:sr-only">{t("topics.headers.views")} : </span>
        <span className="font-semibold">{topic.nbView}</span>
      </p>
      <div className="md:text-right">
        <LastPost
          lastPost={topic.lastPost}
          to={`/forum/topic/${topic.id}?page=last`}
        />
      </div>
    </li>
  );
}
