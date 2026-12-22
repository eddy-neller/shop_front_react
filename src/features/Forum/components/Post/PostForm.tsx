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
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import PostCard from "@/features/Forum/components/Post/PostCard";
import PreviewDialog from "@/features/Forum/components/PreviewDialog";
import { useAddPost, useEditPost } from "@/features/Forum/hooks/useForum";
import {
  createPostSchema,
  type PostFormData,
} from "@/features/Forum/schemas/forum";
import type { ForumPost, ForumPostAuthor } from "@/features/Forum/types/forum";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";
import { pageSearch } from "@/lib/utils/pageParam";

interface PostFormProps {
  readonly topicId: string;
  // Auteur montré dans l'aperçu : celui du message corrigé, sinon le membre connecté.
  readonly author: ForumPostAuthor | null;
  // Présent pour corriger un message, absent pour répondre.
  readonly post?: ForumPost;
  // La page du sujet où s'affiche le message corrigé ; 1 par défaut.
  readonly page?: number;
}

export default function PostForm({
  topicId,
  author,
  post,
  page = 1,
}: PostFormProps) {
  const { t } = useTranslation("forum-message");
  const navigate = useNavigate();
  const addMutation = useAddPost();
  const editMutation = useEditPost();
  const [previewDate, setPreviewDate] = useState<string | null>(null);
  const isEditing = post !== undefined;
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<PostFormData>({
    resolver: zodResolver(createPostSchema(t)),
    defaultValues: { content: post?.content ?? "" },
  });
  const content = useWatch({ control, name: "content" });

  const handleError = (error: Error) =>
    handleAxiosError(
      error,
      setError,
      true,
      isEditing ? t("form.updateError") : t("form.addError")
    );

  const submit = (data: PostFormData) => {
    if (post) {
      // Une correction ramène au message, sur sa page.
      editMutation.mutate(
        { id: post.id, payload: { content: data.content } },
        {
          onSuccess: (saved) => {
            toast.success(t("form.updateSuccess"));
            navigate(
              `/forum/topic/${topicId}${pageSearch(page)}#post-${saved.id}`
            );
          },
          onError: handleError,
        }
      );
    } else {
      // Une réponse est le dernier message du sujet.
      addMutation.mutate(
        { topicId, content: data.content },
        {
          onSuccess: (saved) => {
            toast.success(t("form.addSuccess"));
            navigate(`/forum/topic/${topicId}?page=last#post-${saved.id}`);
          },
          onError: handleError,
        }
      );
    }
  };

  return (
    <Card className="mx-auto max-w-3xl">
      <CardContent>
        <form
          onSubmit={handleSubmit(submit)}
          noValidate
          className="flex flex-col gap-6"
        >
          <Field data-invalid={!!errors.content}>
            <FieldLabel htmlFor="forum-post-content">
              {t("form.content.label")}
            </FieldLabel>
            <FieldContent>
              <Textarea
                id="forum-post-content"
                rows={10}
                placeholder={t("form.content.placeholder")}
                aria-invalid={!!errors.content}
                {...register("content")}
              />
              <FieldError
                errors={errors.content ? [errors.content] : undefined}
              />
            </FieldContent>
          </Field>
          <div className="flex flex-wrap justify-center gap-3">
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
              {t("form.preview")}
            </Button>
          </div>
        </form>
        {previewDate !== null && (
          <PreviewDialog
            title={t("modal.previewTitle")}
            description={t("modal.previewDescription")}
            onClose={() => setPreviewDate(null)}
          >
            <PostCard
              post={{
                content: content.trim(),
                member: author,
                createdAt: post?.createdAt ?? previewDate,
                updatedAt: previewDate,
              }}
            />
          </PreviewDialog>
        )}
      </CardContent>
    </Card>
  );
}
