import type { TFunction } from "i18next";
import { z } from "zod";

// Bornes de service_community (`MemberProfile::LENGTHS`). Un champ vide efface
// la valeur : le minimum ne vaut que pour un champ rempli.
const MIN_LENGTH = 2;

const optionalText = (max: number, minMessage: string, maxMessage: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || value.length >= MIN_LENGTH, minMessage)
    .max(max, maxMessage);

// Même règle que le back : http ou https, et un domaine avec un point.
const isWebUrl = (value: string) => {
  if (!URL.canParse(value)) {
    return false;
  }

  const { protocol, hostname } = new URL(value);

  return (
    (protocol === "http:" || protocol === "https:") && hostname.includes(".")
  );
};

export const createEditProfileFormSchema = (t: TFunction<"user">) =>
  z.object({
    city: optionalText(
      30,
      t("forms.editProfile.city.min"),
      t("forms.editProfile.city.max")
    ),
    hobbies: optionalText(
      200,
      t("forms.editProfile.hobbies.min"),
      t("forms.editProfile.hobbies.max")
    ),
    job: optionalText(
      80,
      t("forms.editProfile.job.min"),
      t("forms.editProfile.job.max")
    ),
    quote: optionalText(
      60,
      t("forms.editProfile.quote.min"),
      t("forms.editProfile.quote.max")
    ),
    signature: optionalText(
      150,
      t("forms.editProfile.signature.min"),
      t("forms.editProfile.signature.max")
    ),
    website: z
      .string()
      .trim()
      .max(100, t("forms.editProfile.website.max"))
      .refine(
        (value) => value === "" || isWebUrl(value),
        t("forms.editProfile.website.invalid")
      ),
  });

export type EditProfileFormData = z.infer<
  ReturnType<typeof createEditProfileFormSchema>
>;
