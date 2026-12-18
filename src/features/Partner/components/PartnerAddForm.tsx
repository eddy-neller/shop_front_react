import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Eye, Save } from "lucide-react";
import { toast } from "sonner";
import LoadingButton from "@/components/LoadingButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PartnerDetailView from "@/features/Partner/components/PartnerDetailView";
import { useAddPartner } from "@/features/Partner/hooks/usePartners";
import {
  createPartnerSchema,
  type PartnerFormData,
} from "@/features/Partner/schemas/partner";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

interface PartnerAddFormProps {
  readonly userAccountId: string;
}

export default function PartnerAddForm({ userAccountId }: PartnerAddFormProps) {
  const { t, i18n } = useTranslation("partner");
  const navigate = useNavigate();
  const mutation = useAddPartner();
  const [previewDate, setPreviewDate] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<PartnerFormData>({
    resolver: zodResolver(createPartnerSchema(t)),
    defaultValues: { title: "", url: "", description: { en: "", fr: "" } },
  });
  const values = useWatch({ control });
  const previewDescription =
    i18n.language.startsWith("fr") && values.description?.fr?.trim()
      ? values.description.fr.trim()
      : values.description?.en?.trim();
  const submit = (data: PartnerFormData) => {
    mutation.mutate(
      {
        title: data.title,
        url: data.url,
        userAccountId,
        description: {
          en: data.description.en,
          ...(data.description.fr ? { fr: data.description.fr } : {}),
        },
      },
      {
        onSuccess: (partner) => {
          toast.success(t("toast.addSuccess"));
          navigate(`/partner/${partner.id}`);
        },
        onError: (error) =>
          handleAxiosError(error, setError, true, t("errors.addGeneric")),
      }
    );
  };
  return (
    <Card className="mx-auto max-w-2xl">
      <CardContent className="pt-6">
        <p className="mb-6 text-sm text-muted-foreground">{t("form.notice")}</p>
        <form onSubmit={handleSubmit(submit)} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="partner-title">
                {t("form.title.label")}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="partner-title"
                  aria-invalid={!!errors.title}
                  {...register("title")}
                />
                <FieldError
                  errors={errors.title ? [errors.title] : undefined}
                />
              </FieldContent>
            </Field>
            <Field data-invalid={!!errors.url}>
              <FieldLabel htmlFor="partner-url">
                {t("form.url.label")}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="partner-url"
                  type="url"
                  placeholder="https://example.com"
                  aria-invalid={!!errors.url}
                  {...register("url")}
                />
                <FieldError errors={errors.url ? [errors.url] : undefined} />
              </FieldContent>
            </Field>
            {(["en", "fr"] as const).map((language) => (
              <Field
                key={language}
                data-invalid={!!errors.description?.[language]}
              >
                <FieldLabel htmlFor={`partner-description-${language}`}>
                  {t(`form.description.${language}`)}
                </FieldLabel>
                <FieldContent>
                  <Textarea
                    id={`partner-description-${language}`}
                    rows={6}
                    aria-invalid={!!errors.description?.[language]}
                    {...register(`description.${language}`)}
                  />
                  <FieldError
                    errors={
                      errors.description?.[language]
                        ? [errors.description[language]]
                        : undefined
                    }
                  />
                </FieldContent>
              </Field>
            ))}
          </FieldGroup>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <LoadingButton
              type="submit"
              isBusy={mutation.isPending}
              label={t("actions.add")}
              busyLabel={t("actions.sending")}
              icon={<Save className="h-4 w-4" />}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleSubmit(() =>
                setPreviewDate(new Date().toISOString())
              )}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t("actions.preview")}
            </Button>
          </div>
        </form>
        <Dialog
          open={previewDate !== null}
          onOpenChange={(open) => {
            if (!open) setPreviewDate(null);
          }}
        >
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>{t("actions.preview")}</DialogTitle>
              <DialogDescription>{t("form.notice")}</DialogDescription>
            </DialogHeader>
            {previewDate !== null && (
              <PartnerDetailView
                headingLevel="h3"
                partner={{
                  title: values.title?.trim() ?? "",
                  url: values.url?.trim() ?? "",
                  description: previewDescription ?? "",
                  imageUrl: null,
                  createdAt: previewDate,
                  nbClic: 0,
                  published: false,
                }}
                action={
                  <Button disabled>
                    {t("card.visit")}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </Button>
                }
              />
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
