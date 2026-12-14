import type { TFunction } from "i18next";
import { z } from "zod";

// Limites de `SignaturePostInput` côté back, appliquées après `trim`.
export const AUTHOR_MIN = 2;
export const AUTHOR_MAX = 40;
export const MESSAGE_MIN = 4;
export const MESSAGE_MAX = 500;

export const createSignatureSchema = (t: TFunction<"guestbook">) =>
  z.object({
    auteur: z
      .string()
      .trim()
      .min(1, t("form.author.required"))
      .min(AUTHOR_MIN, t("form.author.min", { count: AUTHOR_MIN }))
      .max(AUTHOR_MAX, t("form.author.max", { count: AUTHOR_MAX })),
    message: z
      .string()
      .trim()
      .min(1, t("form.message.required"))
      .min(MESSAGE_MIN, t("form.message.min", { count: MESSAGE_MIN }))
      .max(MESSAGE_MAX, t("form.message.max", { count: MESSAGE_MAX })),
  });

export type SignatureFormData = z.infer<
  ReturnType<typeof createSignatureSchema>
>;
