import type { TFunction } from "i18next";
import { z } from "zod";

// Bornes du domaine de service_community (`Message`, `MessageSubject`,
// `MessageBody`).
export const RECIPIENTS_MAX = 8;
export const SUBJECT_MIN_LENGTH = 5;
export const SUBJECT_MAX_LENGTH = 80;
export const BODY_MIN_LENGTH = 5;
export const BODY_MAX_LENGTH = 1000;

export const createMessageSchema = (t: TFunction<"mailbox">) =>
  z.object({
    recipientIds: z
      .array(z.string())
      .min(1, t("form.recipients.required"))
      .max(RECIPIENTS_MAX, t("form.recipients.max")),
    subject: z
      .string()
      .trim()
      .min(1, t("form.subject.required"))
      .min(SUBJECT_MIN_LENGTH, t("form.subject.min"))
      .max(SUBJECT_MAX_LENGTH, t("form.subject.max")),
    body: z
      .string()
      .trim()
      .min(1, t("form.body.required"))
      .min(BODY_MIN_LENGTH, t("form.body.min"))
      .max(BODY_MAX_LENGTH, t("form.body.max")),
  });

export type MessageFormData = z.infer<ReturnType<typeof createMessageSchema>>;
