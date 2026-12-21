import type { TFunction } from "i18next";
import { z } from "zod";
import { readImageSize } from "@/features/User/utils/image";

// Règles de service_community (`MemberUserbarValidatorInterface`).
export const USERBAR_TYPES = ["image/png", "image/gif", "image/jpeg"];
export const USERBAR_MAX_SIZE = 200 * 1024;
export const USERBAR_WIDTH = 350;
export const USERBAR_HEIGHT = 19;

export const createUserbarFormSchema = (t: TFunction<"user">) =>
  z.object({
    userbarFile: z.instanceof(FileList).superRefine(async (files, ctx) => {
      const file = files[0];
      const fail = (message: string) => {
        ctx.addIssue({ code: "custom", message });
      };

      if (!file) {
        fail(t("forms.userbar.required"));
        return;
      }
      if (!USERBAR_TYPES.includes(file.type)) {
        fail(t("forms.userbar.type"));
        return;
      }
      if (file.size > USERBAR_MAX_SIZE) {
        fail(t("forms.userbar.size"));
        return;
      }

      // Le back exige la taille exacte : la vérifier ici évite un aller-retour
      // et donne un message traduit sous le champ.
      const size = await readImageSize(file);
      if (!size) {
        fail(t("forms.userbar.type"));
      } else if (
        size.width !== USERBAR_WIDTH ||
        size.height !== USERBAR_HEIGHT
      ) {
        fail(t("forms.userbar.dimensions"));
      }
    }),
  });

export type UserbarFormData = z.infer<
  ReturnType<typeof createUserbarFormSchema>
>;
