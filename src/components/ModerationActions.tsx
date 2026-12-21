import type { ReactNode } from "react";
import { CheckSquare, Settings, Shuffle, Square } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface ModerationAction<TKey extends string = string> {
  key: TKey;
  label: string;
  icon: ReactNode;
}

interface ModerationActionsProps<TKey extends string> {
  // Les éléments affichés, que la sélection peut couvrir.
  readonly ids: readonly string[];
  readonly selectedIds: readonly string[];
  readonly onSelectedIdsChange: (ids: string[]) => void;
  readonly actions: readonly ModerationAction<TKey>[];
  readonly onAction: (key: TKey) => void;
  readonly isBusy?: boolean;
}

// Sélection en lot (tout cocher, tout décocher, inverser) et menu des actions
// sur la sélection. La sélection appartient au parent, qui applique l'action.
export default function ModerationActions<TKey extends string>({
  ids,
  selectedIds,
  onSelectedIdsChange,
  actions,
  onAction,
  isBusy = false,
}: ModerationActionsProps<TKey>) {
  const { t } = useTranslation("common");
  const isEmpty = selectedIds.length === 0;

  return (
    <div
      role="region"
      aria-label={t("moderation.regionAria")}
      className="flex flex-wrap items-center gap-2"
    >
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => onSelectedIdsChange([...ids])}
      >
        <CheckSquare aria-hidden="true" />
        {t("moderation.selectAll")}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => onSelectedIdsChange([])}
      >
        <Square aria-hidden="true" />
        {t("moderation.unselectAll")}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() =>
          onSelectedIdsChange(ids.filter((id) => !selectedIds.includes(id)))
        }
      >
        <Shuffle aria-hidden="true" />
        {t("moderation.invert")}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={isEmpty || isBusy}
            aria-busy={isBusy || undefined}
          >
            <Settings aria-hidden="true" />
            {t("moderation.actions")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {actions.map((action) => (
            <DropdownMenuItem
              key={action.key}
              onSelect={() => onAction(action.key)}
            >
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
