import { Link } from "react-router";
import { subject } from "@casl/ability";
import { Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Can } from "@/contexts/AbilityContext";
import type { ForumPost } from "@/features/Forum/types/forum";
import { Action, SubjectType } from "@/lib/utils/ability";
import { pageSearch } from "@/lib/utils/pageParam";

interface PostActionsProps {
  readonly post: ForumPost;
  // La catégorie du sujet : le message initial se corrige avec son sujet.
  readonly categoryId: string;
  // La page du sujet où il s'affiche : la correction y ramène.
  readonly page: number;
  readonly onDelete: (post: ForumPost) => void;
  readonly isDeleting: boolean;
}

// Modifier (son auteur, les modérateurs) et supprimer (les modérateurs, comme
// sur en_develop). Le message initial ne se supprime pas : c'est le sujet
// qu'on supprime.
export default function PostActions({
  post,
  categoryId,
  page,
  onDelete,
  isDeleting,
}: PostActionsProps) {
  const { t } = useTranslation("forum-message");
  const caslPost = subject(SubjectType.FORUM_POST, { member: post.member });
  const editPath = post.initial
    ? `/forum/category/${categoryId}/edit/${post.topicId}`
    : `/forum/topic/${post.topicId}/edit/${post.id}${pageSearch(page)}`;

  return (
    <div className="flex gap-2">
      <Can I={Action.UPDATE} this={caslPost}>
        <Button asChild size="icon" variant="outline">
          <Link
            to={editPath}
            aria-label={t("card.edit")}
            title={t("card.edit")}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
      </Can>
      {!post.initial && (
        <Can I={Action.DELETE} a={SubjectType.FORUM_POST}>
          <Button
            type="button"
            size="icon"
            variant="destructive"
            aria-label={t("card.delete")}
            title={t("card.delete")}
            disabled={isDeleting}
            onClick={() => onDelete(post)}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </Can>
      )}
    </div>
  );
}
