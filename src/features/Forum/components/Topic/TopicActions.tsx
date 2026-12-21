import { Link } from "react-router";
import { subject } from "@casl/ability";
import { ArrowRightLeft, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Can } from "@/contexts/AbilityContext";
import type { ForumTopic } from "@/features/Forum/types/forum";
import { Action, SubjectType } from "@/lib/utils/ability";

interface TopicActionsProps {
  readonly topic: ForumTopic;
  readonly onMove: (topic: ForumTopic) => void;
  readonly onDelete: (topic: ForumTopic) => void;
  readonly isBusy: boolean;
}

// Modifier (son auteur, les modérateurs), déplacer et supprimer (les
// modérateurs).
export default function TopicActions({
  topic,
  onMove,
  onDelete,
  isBusy,
}: TopicActionsProps) {
  const { t } = useTranslation("forum-sujet");
  // `subject()` marque l'objet qu'il reçoit : une copie, pas la donnée du cache.
  const caslTopic = subject(SubjectType.FORUM_TOPIC, { member: topic.member });

  return (
    <div className="flex shrink-0 gap-1">
      <Can I={Action.MODERATE} a={SubjectType.FORUM_TOPIC}>
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={t("topicCard.move")}
          title={t("topicCard.move")}
          disabled={isBusy}
          onClick={() => onMove(topic)}
        >
          <ArrowRightLeft aria-hidden="true" />
        </Button>
      </Can>
      <Can I={Action.UPDATE} this={caslTopic}>
        <Button asChild size="icon" variant="outline">
          <Link
            to={`/forum/category/${topic.categoryId}/edit/${topic.id}`}
            aria-label={t("topicCard.edit")}
            title={t("topicCard.edit")}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
      </Can>
      <Can I={Action.DELETE} a={SubjectType.FORUM_TOPIC}>
        <Button
          type="button"
          size="icon"
          variant="destructive"
          aria-label={t("topicCard.delete")}
          title={t("topicCard.delete")}
          disabled={isBusy}
          onClick={() => onDelete(topic)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </Can>
    </div>
  );
}
