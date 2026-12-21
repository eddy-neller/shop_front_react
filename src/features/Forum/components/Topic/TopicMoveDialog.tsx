import { useState } from "react";
import { ArrowRightLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import LoadingButton from "@/components/LoadingButton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ForumCategory, ForumTopic } from "@/features/Forum/types/forum";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

interface TopicMoveDialogProps {
  readonly topic: ForumTopic;
  readonly categories: readonly ForumCategory[];
  readonly onCancel: () => void;
  readonly onConfirm: (categoryId: string) => void;
  readonly isBusy: boolean;
}

// Choix de la catégorie où déplacer un sujet : une racine ou une
// sous-catégorie, sauf la sienne. Monté pour un sujet, puis démonté.
export default function TopicMoveDialog({
  topic,
  categories,
  onCancel,
  onConfirm,
  isBusy,
}: TopicMoveDialogProps) {
  const { t } = useTranslation("forum-sujet");
  const [categoryId, setCategoryId] = useState("");
  const name = (value: string) => coupeMot(supRepLettre(value), 15);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("move.title", { title: name(topic.title) })}
          </DialogTitle>
          <DialogDescription>{t("move.description")}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="forum-move-category">{t("move.label")}</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger id="forum-move-category" className="w-full">
              <SelectValue placeholder={t("move.placeholder")} />
            </SelectTrigger>
            <SelectContent>
              {categories.map((root) => (
                <SelectGroup key={root.id}>
                  <SelectLabel>{name(root.name)}</SelectLabel>
                  {root.id !== topic.categoryId && (
                    <SelectItem value={root.id}>{name(root.name)}</SelectItem>
                  )}
                  {root.children
                    .filter((child) => child.id !== topic.categoryId)
                    .map((child) => (
                      <SelectItem key={child.id} value={child.id}>
                        {`${name(root.name)} › ${name(child.name)}`}
                      </SelectItem>
                    ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t("move.cancel")}
          </Button>
          <LoadingButton
            type="button"
            disabled={!categoryId}
            isBusy={isBusy}
            onClick={() => onConfirm(categoryId)}
            label={t("move.confirm")}
            icon={<ArrowRightLeft className="h-4 w-4" />}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
