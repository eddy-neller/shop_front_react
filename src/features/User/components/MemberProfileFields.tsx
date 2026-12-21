import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { EditProfileFormData } from "@/features/User/schemas/profile";

// Champs du profil communautaire, à la place des sections de lecture de la
// fiche (`MemberProfileSections`) ; le formulaire vient d'`EditProfileForm`.

interface ProfileTextFieldProps {
  name: keyof EditProfileFormData;
}

const ProfileTextField = ({ name }: ProfileTextFieldProps) => {
  const { t } = useTranslation("user");
  const {
    register,
    formState: { errors },
  } = useFormContext<EditProfileFormData>();
  const error = errors[name];

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>
        {t(`forms.editProfile.${name}.label`)}
      </FieldLabel>
      <FieldContent>
        <Input
          id={name}
          type={name === "website" ? "url" : "text"}
          placeholder={t(`forms.editProfile.${name}.placeholder`)}
          aria-invalid={!!error}
          {...register(name)}
        />
        {name === "website" && (
          <FieldDescription>
            {t("forms.editProfile.website.hint")}
          </FieldDescription>
        )}
        <FieldError errors={error ? [error] : undefined} />
      </FieldContent>
    </Field>
  );
};

// Ville, passions, travail et site web.
export const MemberAboutFields = () => (
  <div className="space-y-4 pt-2 border-t">
    <ProfileTextField name="city" />
    <ProfileTextField name="hobbies" />
    <ProfileTextField name="job" />
    <ProfileTextField name="website" />
  </div>
);

// Citation et signature.
export const MemberSignatureFields = () => (
  <div className="space-y-4 pt-2 border-t">
    <ProfileTextField name="quote" />
    <ProfileTextField name="signature" />
  </div>
);
