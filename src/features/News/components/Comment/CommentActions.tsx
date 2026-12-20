import { Link } from "react-router";
import { subject } from "@casl/ability";
import { Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Can } from "@/contexts/AbilityContext";
import type { NewsComment } from "@/features/News/types/news";
import { Action, SubjectType } from "@/lib/utils/ability";

interface CommentActionsProps {
  readonly comment: NewsComment;
  readonly onDelete: (comment: NewsComment) => void;
  readonly isDeleting: boolean;
}

// Modifier et supprimer : l'auteur du commentaire et les modérateurs.
export default function CommentActions({
  comment,
  onDelete,
  isDeleting,
}: CommentActionsProps) {
  const { t } = useTranslation("news-comment");
  // `subject()` marque l'objet qu'il reçoit : une copie, pas la donnée du cache.
  const caslComment = subject(SubjectType.NEWS_COMMENT, {
    member: comment.member,
  });

  return (
    <div className="flex gap-2">
      <Can I={Action.UPDATE} this={caslComment}>
        <Button asChild size="icon" variant="outline">
          <Link
            to={`/news/${comment.articleId}/edit/${comment.id}`}
            aria-label={t("actions.edit")}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
      </Can>
      <Can I={Action.DELETE} this={caslComment}>
        <Button
          type="button"
          size="icon"
          variant="destructive"
          aria-label={t("actions.delete")}
          disabled={isDeleting}
          onClick={() => onDelete(comment)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </Can>
    </div>
  );
}
