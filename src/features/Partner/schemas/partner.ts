import type { TFunction } from "i18next";
import { z } from "zod";

// Bornes de PartnerPostInput : anglais obligatoire, français facultatif.
export const createPartnerSchema = (t: TFunction<"partner">) => {
  const description = z
    .string()
    .trim()
    .min(2, t("form.description.min"))
    .max(1000, t("form.description.max"));

  return z.object({
    title: z
      .string()
      .trim()
      .min(1, t("form.title.required"))
      .min(2, t("form.title.min"))
      .max(100, t("form.title.max")),
    url: z
      .string()
      .trim()
      .min(1, t("form.url.required"))
      .min(10, t("form.url.min"))
      .max(100, t("form.url.max"))
      .refine((value) => {
        try {
          const url = new URL(value);
          return (
            ["http:", "https:"].includes(url.protocol) &&
            url.hostname.includes(".")
          );
        } catch {
          return false;
        }
      }, t("form.url.invalid")),
    description: z.object({
      en: z
        .string()
        .trim()
        .min(1, t("form.description.required"))
        .pipe(description),
      fr: z
        .string()
        .trim()
        .refine(
          (value) => value === "" || value.length >= 2,
          t("form.description.min")
        )
        .max(1000, t("form.description.max")),
    }),
  });
};

export type PartnerFormData = z.infer<ReturnType<typeof createPartnerSchema>>;
