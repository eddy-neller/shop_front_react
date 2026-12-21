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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PostCard from "@/features/Forum/components/Post/PostCard";
import PreviewDialog from "@/features/Forum/components/PreviewDialog";
import { useAddTopic, useEditTopic } from "@/features/Forum/hooks/useForum";
import {
  createTopicSchema,
  type TopicFormData,
} from "@/features/Forum/schemas/forum";
import type { ForumPostAuthor, ForumTopic } from "@/features/Forum/types/forum";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

interface TopicFormProps {
  readonly categoryId: string;
  // Auteur montré dans l'aperçu : celui du sujet corrigé, sinon le membre connecté.
  readonly author: ForumPostAuthor | null;
  // Présent pour corriger un sujet, absent pour en ouvrir un.
  readonly topic?: ForumTopic;
}

// Titre et message initial d'un sujet.
export default function TopicForm({
  categoryId,
  author,
  topic,
}: TopicFormProps) {
  const { t } = useTranslation("forum-sujet");
  const navigate = useNavigate();
  const addMutation = useAddTopic();
  const editMutation = useEditTopic();
  const [previewDate, setPreviewDate] = useState<string | null>(null);
  const isEditing = topic !== undefined;
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<TopicFormData>({
    resolver: zodResolver(createTopicSchema(t)),
    defaultValues: {
      title: topic?.title ?? "",
      content: topic?.initialPost?.content ?? "",
    },
  });
  const title = useWatch({ control, name: "title" });
  const content = useWatch({ control, name: "content" });

  const handleError = (error: Error) =>
    handleAxiosError(
      error,
      setError,
      true,
      isEditing ? t("form.updateError") : t("form.addError")
    );

  const submit = (data: TopicFormData) => {
    if (topic) {
      editMutation.mutate(
        { id: topic.id, payload: data },
        {
          onSuccess: () => {
            toast.success(t("form.updateSuccess"));
            navigate(`/forum/topic/${topic.id}`);
          },
          onError: handleError,
        }
      );
    } else {
      addMutation.mutate(
        { categoryId, ...data },
        {
          onSuccess: (created) => {
            toast.success(t("form.addSuccess"));
            navigate(`/forum/topic/${created.id}`);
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
          <Field data-invalid={!!errors.title}>
            <FieldLabel htmlFor="forum-topic-title">
              {t("form.title.label")}
            </FieldLabel>
            <FieldContent>
              <Input
                id="forum-topic-title"
                placeholder={t("form.title.placeholder")}
                aria-invalid={!!errors.title}
                {...register("title")}
              />
              <FieldError errors={errors.title ? [errors.title] : undefined} />
            </FieldContent>
          </Field>
          <Field data-invalid={!!errors.content}>
            <FieldLabel htmlFor="forum-topic-content">
              {t("form.content.label")}
            </FieldLabel>
            <FieldContent>
              <Textarea
                id="forum-topic-content"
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
            <h2 className="border-b bg-muted px-4 py-3 font-semibold">
              {title.trim()}
            </h2>
            <PostCard
              post={{
                content: content.trim(),
                member: author,
                createdAt: topic?.createdAt ?? previewDate,
                updatedAt: previewDate,
              }}
            />
          </PreviewDialog>
        )}
      </CardContent>
    </Card>
  );
}
