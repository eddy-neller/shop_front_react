import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Save } from "lucide-react";
import { toast } from "sonner";
import LoadingButton from "@/components/LoadingButton";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAddSignature } from "@/features/Guestbook/hooks/useSignatures";
import {
  createSignatureSchema,
  type SignatureFormData,
} from "@/features/Guestbook/schemas/signature";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

export default function SignatureAddForm() {
  const { t } = useTranslation("guestbook");
  const navigate = useNavigate();
  const addSignature = useAddSignature();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignatureFormData>({
    resolver: zodResolver(createSignatureSchema(t)),
    defaultValues: { auteur: "", message: "" },
  });

  const onSubmit = (data: SignatureFormData) => {
    addSignature.mutate(data, {
      onSuccess: () => {
        toast.success(t("toast.addSuccess"));
        navigate("/guestbook");
      },
      onError: (error) => {
        handleAxiosError(error, setError, true, t("errors.addGeneric"));
      },
    });
  };

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.auteur}>
              <FieldLabel htmlFor="auteur">{t("form.author.label")}</FieldLabel>
              <FieldContent>
                <Input
                  id="auteur"
                  type="text"
                  autoComplete="nickname"
                  placeholder={t("form.author.placeholder")}
                  aria-invalid={!!errors.auteur}
                  {...register("auteur")}
                />
                <FieldError
                  errors={errors.auteur ? [errors.auteur] : undefined}
                />
              </FieldContent>
            </Field>

            <Field data-invalid={!!errors.message}>
              <FieldLabel htmlFor="message">
                {t("form.message.label")}
              </FieldLabel>
              <FieldContent>
                <Textarea
                  id="message"
                  rows={6}
                  placeholder={t("form.message.placeholder")}
                  aria-invalid={!!errors.message}
                  {...register("message")}
                />
                <FieldError
                  errors={errors.message ? [errors.message] : undefined}
                />
              </FieldContent>
            </Field>
          </FieldGroup>

          <div className="mt-6 flex justify-center">
            <LoadingButton
              type="submit"
              isBusy={addSignature.isPending}
              label={t("form.submit.label")}
              busyLabel={t("form.submit.busy")}
              icon={<Save className="h-4 w-4" />}
            />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
