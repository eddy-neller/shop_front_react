import { useState } from "react";
import { useSearchParams } from "react-router";
import { Lock, Pin, PinOff, Unlock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import ModerationActions, {
  type ModerationAction,
} from "@/components/ModerationActions";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import { Can } from "@/contexts/AbilityContext";
import TopicActions from "@/features/Forum/components/Topic/TopicActions";
import TopicMoveDialog from "@/features/Forum/components/Topic/TopicMoveDialog";
import TopicRow from "@/features/Forum/components/Topic/TopicRow";
import {
  useDeleteTopic,
  useForumCategories,
  useModerateTopics,
  useMoveTopic,
  useTopics,
} from "@/features/Forum/hooks/useForum";
import type {
  ForumTopic,
  ForumTopicModerationAction,
} from "@/features/Forum/types/forum";
import { Action, SubjectType } from "@/lib/utils/ability";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";
import { useConfirm } from "@/contexts/ConfirmContext";

interface TopicListProps {
  readonly categoryId: string;
}

// Sujets d'une catégorie et de ses sous-catégories, épinglés d'abord ; la page
// vit dans l'URL (`?page=2`). Les modérateurs les sélectionnent pour les
// ouvrir, fermer, épingler ou désépingler d'un geste.
export default function TopicList({ categoryId }: TopicListProps) {
  const { t } = useTranslation("forum-sujet");
  const confirm = useConfirm();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPageParam(searchParams);
  const { data, isPending, isFetching, isError } = useTopics(categoryId, page);
  const categories = useForumCategories();
  const moderateMutation = useModerateTopics();
  const moveMutation = useMoveTopic();
  const deleteMutation = useDeleteTopic();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [topicToMove, setTopicToMove] = useState<ForumTopic | null>(null);
  // La sélection ne vaut que pour la page affichée.
  const listKey = `${categoryId}-${page}`;
  const [selectionKey, setSelectionKey] = useState(listKey);
  if (selectionKey !== listKey) {
    setSelectionKey(listKey);
    setSelectedIds([]);
  }

  const actions: readonly ModerationAction<ForumTopicModerationAction>[] = [
    { key: "open", label: t("moderation.actions.open"), icon: <Unlock /> },
    { key: "close", label: t("moderation.actions.close"), icon: <Lock /> },
    { key: "pin", label: t("moderation.actions.pin"), icon: <Pin /> },
    { key: "unpin", label: t("moderation.actions.unpin"), icon: <PinOff /> },
  ];

  const handleModerate = (action: ForumTopicModerationAction) => {
    const topics = [...selectedIds];
    moderateMutation.mutate(
      { action, topics },
      {
        onSuccess: () => {
          toast.success(t("moderation.success", { count: topics.length }));
          setSelectedIds([]);
        },
        onError: () => toast.error(t("moderation.error")),
      }
    );
  };

  const handleMove = (targetId: string) => {
    if (!topicToMove) return;

    moveMutation.mutate(
      { id: topicToMove.id, categoryId: targetId },
      {
        onSuccess: () => {
          toast.success(t("move.success"));
          setTopicToMove(null);
        },
        onError: () => toast.error(t("move.error")),
      }
    );
  };

  const handleDelete = async (topic: ForumTopic) => {
    const confirmed = await confirm({
      title: t("delete.confirm", { title: topic.title }),
      confirmLabel: t("topicCard.delete"),
      destructive: true,
    });
    if (!confirmed) return;

    deleteMutation.mutate(topic.id, {
      onSuccess: () => toast.success(t("delete.success")),
      onError: () => toast.error(t("delete.error")),
    });
  };

  const toggle = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((other) => other !== id) : [...prev, id]
    );

  if (isPending) return <Spinner loading={isPending} />;
  if (isError) return <ErrorLoadingCard message={t("errors.loadTopics")} />;

  if (isPastLastPage(page, data.totalPages)) {
    return (
      <LastPageRedirect totalPages={data.totalPages} isFetching={isFetching} />
    );
  }

  if (data.items.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        {t("topics.empty")}
      </p>
    );
  }

  const pagination = (
    <Paginate
      currentPage={page}
      pageCount={data.totalPages}
      onPageChange={(nextPage) =>
        setSearchParams((params) => setPageParam(params, nextPage))
      }
      previousLabel={t("topics.previous")}
      nextLabel={t("topics.next")}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {pagination}
      <Can I={Action.MODERATE} a={SubjectType.FORUM_TOPIC}>
        <ModerationActions
          ids={data.items.map((topic) => topic.id)}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          actions={actions}
          onAction={handleModerate}
          isBusy={moderateMutation.isPending}
        />
      </Can>
      <div className="overflow-hidden rounded-xl border bg-card">
        <div
          aria-hidden="true"
          className="hidden grid-cols-[1fr_6rem_6rem_12rem] gap-3 border-b bg-muted px-4 py-3 text-sm font-bold md:grid"
        >
          <span>{t("topics.headers.discussions")}</span>
          <span className="text-center">{t("topics.headers.answers")}</span>
          <span className="text-center">{t("topics.headers.views")}</span>
          <span className="text-right">{t("topics.headers.lastMessage")}</span>
        </div>
        <ul aria-label={t("topics.label")}>
          {data.items.map((topic, index) => (
            <TopicRow
              key={topic.id}
              topic={topic}
              isStriped={index % 2 === 0}
              selection={{
                checked: selectedIds.includes(topic.id),
                onToggle: () => toggle(topic.id),
              }}
              actions={
                <TopicActions
                  topic={topic}
                  onMove={setTopicToMove}
                  onDelete={handleDelete}
                  isBusy={
                    deleteMutation.isPending &&
                    deleteMutation.variables === topic.id
                  }
                />
              }
            />
          ))}
        </ul>
      </div>
      {pagination}
      {topicToMove && (
        <TopicMoveDialog
          topic={topicToMove}
          categories={categories.data ?? []}
          onCancel={() => setTopicToMove(null)}
          onConfirm={handleMove}
          isBusy={moveMutation.isPending}
        />
      )}
    </div>
  );
}
