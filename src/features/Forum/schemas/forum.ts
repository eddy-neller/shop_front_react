import type { TFunction } from "i18next";
import { z } from "zod";

// Bornes de TopicPostInput / PostPostInput de service_community.
export const TITLE_MIN_LENGTH = 5;
export const TITLE_MAX_LENGTH = 80;
export const CONTENT_MIN_LENGTH = 5;
export const CONTENT_MAX_LENGTH = 1000;

const content = (t: TFunction<"forum-sujet"> | TFunction<"forum-message">) =>
  z
    .string()
    .trim()
    .min(1, t("form.content.required"))
    .min(CONTENT_MIN_LENGTH, t("form.content.min"))
    .max(CONTENT_MAX_LENGTH, t("form.content.max"));

export const createTopicSchema = (t: TFunction<"forum-sujet">) =>
  z.object({
    title: z
      .string()
      .trim()
      .min(1, t("form.title.required"))
      .min(TITLE_MIN_LENGTH, t("form.title.min"))
      .max(TITLE_MAX_LENGTH, t("form.title.max")),
    content: content(t),
  });

export const createPostSchema = (t: TFunction<"forum-message">) =>
  z.object({ content: content(t) });

export type TopicFormData = z.infer<ReturnType<typeof createTopicSchema>>;
export type PostFormData = z.infer<ReturnType<typeof createPostSchema>>;
