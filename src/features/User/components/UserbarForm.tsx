import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import LoadingButton from "@/components/LoadingButton";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUpdateMyMemberUserbar } from "@/features/User/hooks/useMember";
import {
  USERBAR_TYPES,
  createUserbarFormSchema,
  type UserbarFormData,
} from "@/features/User/schemas/userbar";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

export default function UserbarForm() {
  const navigate = useNavigate();
  const { t } = useTranslation("user");
  const mutation = useUpdateMyMemberUserbar();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserbarFormData>({
    resolver: zodResolver(createUserbarFormSchema(t)),
  });

  const onSubmit = (data: UserbarFormData) => {
    // Le schéma garantit la présence du fichier.
    const [userbarFile] = data.userbarFile;

    mutation.mutate(userbarFile, {
      onSuccess: () => {
        toast.success(t("forms.userbar.toast.success"));
        navigate("/user/profile");
      },
      onError: (error) => {
        handleAxiosError(error, setError, true, t("forms.userbar.toast.error"));
      },
    });
  };

  const isBusy = isSubmitting || mutation.isPending;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{t("breadcrumb.userbar")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.userbarFile}>
              <FieldLabel htmlFor="userbarFile">
                {t("forms.userbar.label")}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="userbarFile"
                  type="file"
                  accept={USERBAR_TYPES.join(", ")}
                  aria-invalid={!!errors.userbarFile}
                  {...register("userbarFile")}
                />
                <FieldDescription>{t("forms.userbar.hint")}</FieldDescription>
                <FieldError
                  errors={errors.userbarFile ? [errors.userbarFile] : undefined}
                />
              </FieldContent>
            </Field>
          </FieldGroup>

          <div className="pt-4 mt-6">
            <LoadingButton
              type="submit"
              size="lg"
              className="w-full"
              isBusy={isBusy}
              label={t("forms.userbar.submit.label")}
              busyLabel={t("forms.userbar.submit.busy")}
              icon={<Upload className="h-4 w-4" />}
            />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
