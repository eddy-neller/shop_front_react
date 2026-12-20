import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { Eye, Save } from "lucide-react";
import { toast } from "sonner";
import LoadingButton from "@/components/LoadingButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import CommentCard from "@/features/News/components/Comment/CommentCard";
import {
  useAddComment,
  useEditComment,
} from "@/features/News/hooks/useComments";
import {
  createCommentSchema,
  type CommentFormData,
} from "@/features/News/schemas/comment";
import type {
  NewsComment,
  NewsCommentAuthor,
} from "@/features/News/types/news";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

interface CommentFormProps {
  readonly articleId: string;
  // Auteur montré dans l'aperçu : celui du commentaire corrigé, sinon le membre connecté.
  readonly author: NewsCommentAuthor | null;
  // Présent pour corriger un commentaire, absent pour en ajouter un.
  readonly comment?: NewsComment;
}

export default function CommentForm({
  articleId,
  author,
  comment,
}: CommentFormProps) {
  const { t } = useTranslation("news-comment");
  const navigate = useNavigate();
  const addMutation = useAddComment();
  const editMutation = useEditComment();
  const [previewDate, setPreviewDate] = useState<string | null>(null);
  const isEditing = comment !== undefined;
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<CommentFormData>({
    resolver: zodResolver(createCommentSchema(t)),
    defaultValues: { content: comment?.content ?? "" },
  });
  const content = useWatch({ control, name: "content" });

  const handleSuccess = () => {
    toast.success(isEditing ? t("toast.updateSuccess") : t("toast.addSuccess"));
    navigate(`/news/${articleId}`);
  };
  const handleError = (error: Error) =>
    handleAxiosError(
      error,
      setError,
      true,
      isEditing ? t("error.update") : t("error.add")
    );

  const submit = (data: CommentFormData) => {
    const callbacks = { onSuccess: handleSuccess, onError: handleError };

    if (comment) {
      editMutation.mutate(
        { id: comment.id, payload: { content: data.content } },
        callbacks
      );
    } else {
      addMutation.mutate({ articleId, content: data.content }, callbacks);
    }
  };

  return (
    <Card className="mx-auto max-w-3xl">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(submit)} noValidate>
          <Field data-invalid={!!errors.content}>
            <FieldLabel htmlFor="news-comment-content">
              {t("form.comment.label")}
            </FieldLabel>
            <FieldContent>
              <Textarea
                id="news-comment-content"
                rows={10}
                placeholder={t("form.comment.placeholder")}
                aria-invalid={!!errors.content}
                {...register("content")}
              />
              <FieldError
                errors={errors.content ? [errors.content] : undefined}
              />
            </FieldContent>
          </Field>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <LoadingButton
              type="submit"
              isBusy={addMutation.isPending || editMutation.isPending}
              label={
                isEditing
                  ? t("form.submit.update.label")
                  : t("form.submit.add.label")
              }
              busyLabel={
                isEditing
                  ? t("form.submit.update.busy")
                  : t("form.submit.add.busy")
              }
              icon={<Save className="h-4 w-4" />}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleSubmit(() =>
                setPreviewDate(new Date().toISOString())
              )}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t("form.submit.preview")}
            </Button>
          </div>
        </form>
        <Dialog
          open={previewDate !== null}
          onOpenChange={(open) => {
            if (!open) setPreviewDate(null);
          }}
        >
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>{t("modal.previewTitle")}</DialogTitle>
              <DialogDescription>
                {t("modal.previewDescription")}
              </DialogDescription>
            </DialogHeader>
            {previewDate !== null && (
              <div className="overflow-hidden rounded-xl border">
                <CommentCard
                  comment={{
                    content: content.trim(),
                    member: author,
                    // Une correction garde sa date de publication.
                    createdAt: comment?.createdAt ?? previewDate,
                    updatedAt: previewDate,
                  }}
                />
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
