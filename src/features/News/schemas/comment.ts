import type { TFunction } from "i18next";
import { z } from "zod";

// Bornes de CommentPostInput / CommentPatchInput.
export const COMMENT_MIN_LENGTH = 5;
export const COMMENT_MAX_LENGTH = 1000;

export const createCommentSchema = (t: TFunction<"news-comment">) =>
  z.object({
    content: z
      .string()
      .trim()
      .min(1, t("form.comment.required"))
      .min(COMMENT_MIN_LENGTH, t("form.comment.min"))
      .max(COMMENT_MAX_LENGTH, t("form.comment.max")),
  });

export type CommentFormData = z.infer<ReturnType<typeof createCommentSchema>>;
