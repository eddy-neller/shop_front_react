import type { ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import LoadingButton from "@/components/LoadingButton";
import { Button } from "@/components/ui/button";
import { useUpdateMyMemberProfile } from "@/features/User/hooks/useMember";
import {
  createEditProfileFormSchema,
  type EditProfileFormData,
} from "@/features/User/schemas/profile";
import type { CommunityMember } from "@/features/User/types/member";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

interface EditProfileFormProps {
  member: CommunityMember;
  // Fin de l'édition : enregistrement réussi ou annulation.
  onDone: () => void;
  // Le contenu de la fiche, dont les champs (`MemberProfileFields`).
  children: ReactNode;
}

const toFormValues = (member: CommunityMember): EditProfileFormData => ({
  city: member.city ?? "",
  hobbies: member.hobbies ?? "",
  job: member.job ?? "",
  quote: member.quote ?? "",
  signature: member.signature ?? "",
  website: member.website ?? "",
});

// Formulaire du profil communautaire, posé sur la fiche : les champs prennent
// la place des valeurs, le reste de la fiche reste en lecture.
export default function EditProfileForm({
  member,
  onDone,
  children,
}: EditProfileFormProps) {
  const { t } = useTranslation("user");
  const mutation = useUpdateMyMemberProfile();

  const form = useForm<EditProfileFormData>({
    resolver: zodResolver(createEditProfileFormSchema(t)),
    // Lues à l'ouverture de l'édition : la fiche monte le formulaire à
    // chaque passage en mode édition.
    defaultValues: toFormValues(member),
  });
  const {
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = form;

  // Tous les champs partent : un champ vidé efface la valeur côté back.
  const onSubmit = (data: EditProfileFormData) => {
    mutation.mutate(data, {
      onSuccess: () => {
        toast.success(t("forms.editProfile.toast.success"));
        onDone();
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
    <FormProvider {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        autoComplete="off"
        noValidate
        className="space-y-4"
        aria-label={t("forms.editProfile.title")}
      >
        <p className="text-sm text-muted-foreground">
          {t("forms.editProfile.intro")}
        </p>
        {children}
        <div className="flex flex-wrap justify-end gap-2 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onDone}
            disabled={isBusy}
          >
            {t("forms.editProfile.cancel")}
          </Button>
          <LoadingButton
            type="submit"
            isBusy={isBusy}
            label={t("forms.editProfile.submit.label")}
            busyLabel={t("forms.editProfile.submit.busy")}
            icon={<Save className="h-4 w-4" />}
          />
        </div>
      </form>
    </FormProvider>
  );
}
