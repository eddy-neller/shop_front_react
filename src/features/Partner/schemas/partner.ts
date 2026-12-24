import type { TFunction } from "i18next";
import { z } from "zod";
import { readImageSize } from "@/lib/utils/image";

// Bornes du back (`app.partner_image.*`).
export const PARTNER_IMAGE_TYPES = ["image/png", "image/jpeg"];
export const PARTNER_IMAGE_MAX_SIZE = 2 * 1024 * 1024;
export const PARTNER_IMAGE_MAX_WIDTH = 1280;
export const PARTNER_IMAGE_MAX_HEIGHT = 960;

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
    // Facultative pour l'API, obligatoire ici comme dans l'ancien front : un
    // partenaire sans image ne peut pas être publié.
    imageFile: z.instanceof(FileList).superRefine(async (files, ctx) => {
      const file = files[0];
      const fail = (message: string) => {
        ctx.addIssue({ code: "custom", message });
      };

      if (!file) {
        fail(t("form.image.required"));
        return;
      }
      if (!PARTNER_IMAGE_TYPES.includes(file.type)) {
        fail(t("form.image.type"));
        return;
      }
      if (file.size > PARTNER_IMAGE_MAX_SIZE) {
        fail(t("form.image.size"));
        return;
      }

      const size = await readImageSize(file);
      if (!size) {
        fail(t("form.image.type"));
      } else if (
        size.width > PARTNER_IMAGE_MAX_WIDTH ||
        size.height > PARTNER_IMAGE_MAX_HEIGHT
      ) {
        fail(t("form.image.dimensions"));
      }
    }),
  });
};

export type PartnerFormData = z.infer<ReturnType<typeof createPartnerSchema>>;
