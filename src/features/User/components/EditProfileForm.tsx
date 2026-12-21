import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { UserPen } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import LoadingButton from "@/components/LoadingButton";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUpdateMyMemberProfile } from "@/features/User/hooks/useMember";
import {
  createEditProfileFormSchema,
  type EditProfileFormData,
} from "@/features/User/schemas/profile";
import type { CommunityMember } from "@/features/User/types/member";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

interface EditProfileFormProps {
  member: CommunityMember;
}

const FIELDS: readonly (keyof EditProfileFormData)[] = [
  "city",
  "hobbies",
  "job",
  "quote",
  "website",
  "signature",
];

const toFormValues = (member: CommunityMember): EditProfileFormData => ({
  city: member.city ?? "",
  hobbies: member.hobbies ?? "",
  job: member.job ?? "",
  quote: member.quote ?? "",
  signature: member.signature ?? "",
  website: member.website ?? "",
});

export default function EditProfileForm({ member }: EditProfileFormProps) {
  const navigate = useNavigate();
  const { t } = useTranslation("user");
  const mutation = useUpdateMyMemberProfile();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileFormData>({
    resolver: zodResolver(createEditProfileFormSchema(t)),
    // Lues au montage : la page n'affiche le formulaire qu'une fois le
    // profil chargé.
    defaultValues: toFormValues(member),
  });

  // Tous les champs partent : un champ vidé efface la valeur côté back.
  const onSubmit = (data: EditProfileFormData) => {
    mutation.mutate(data, {
      onSuccess: () => {
        toast.success(t("forms.editProfile.toast.success"));
        navigate("/user/profile");
      },
      onError: (error) => {
        handleAxiosError(
          error,
          setError,
          true,
          t("forms.editProfile.toast.error")
        );
      },
    });
  };

  const isBusy = isSubmitting || mutation.isPending;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{t("breadcrumb.editProfile")}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-6">
          {t("forms.editProfile.intro")}
        </p>

        <form onSubmit={handleSubmit(onSubmit)} autoComplete="off" noValidate>
          <FieldGroup>
            {FIELDS.map((name) => (
              <Field key={name} data-invalid={!!errors[name]}>
                <FieldLabel htmlFor={name}>
                  {t(`forms.editProfile.${name}.label`)}
                </FieldLabel>
                <FieldContent>
                  <Input
                    id={name}
                    type={name === "website" ? "url" : "text"}
                    placeholder={t(`forms.editProfile.${name}.placeholder`)}
                    aria-invalid={!!errors[name]}
                    {...register(name)}
                  />
                  {name === "website" && (
                    <FieldDescription>
                      {t("forms.editProfile.website.hint")}
                    </FieldDescription>
                  )}
                  <FieldError
                    errors={errors[name] ? [errors[name]] : undefined}
                  />
                </FieldContent>
              </Field>
            ))}
          </FieldGroup>

          <div className="pt-4 mt-6">
            <LoadingButton
              type="submit"
              size="lg"
              className="w-full"
              isBusy={isBusy}
              label={t("forms.editProfile.submit.label")}
              busyLabel={t("forms.editProfile.submit.busy")}
              icon={<UserPen className="h-4 w-4" />}
            />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
