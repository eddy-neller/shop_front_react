import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PartnerDetailView from "@/features/Partner/components/PartnerDetailView";
import {
  useAddPartner,
  useUploadPartnerImage,
} from "@/features/Partner/hooks/usePartners";
import {
  PARTNER_IMAGE_TYPES,
  createPartnerSchema,
  type PartnerFormData,
} from "@/features/Partner/schemas/partner";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

interface PartnerPreview {
  readonly date: string;
  // Adresse `blob:` du fichier choisi, libérée quand l'aperçu se ferme.
  readonly imageUrl: string;
}

interface PartnerAddFormProps {
  readonly userAccountId: string;
}

export default function PartnerAddForm({ userAccountId }: PartnerAddFormProps) {
  const { t, i18n } = useTranslation("partner");
  const navigate = useNavigate();
  const addPartner = useAddPartner();
  const uploadImage = useUploadPartnerImage();
  // Proposition déjà enregistrée dont l'image n'est pas passée : seul l'envoi
  // de l'image se rejoue, le titre étant désormais pris.
  const savedPartner = addPartner.data;
  const [preview, setPreview] = useState<PartnerPreview | null>(null);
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

  const previewImageUrl = preview?.imageUrl;
  useEffect(() => {
    if (!previewImageUrl) return undefined;
    return () => URL.revokeObjectURL(previewImageUrl);
  }, [previewImageUrl]);

  const sendImage = (id: string, imageFile: File) => {
    uploadImage.mutate(
      { id, imageFile },
      {
        onSuccess: () => {
          toast.success(t("toast.addSuccess"));
          navigate(`/partner/${id}`);
        },
        onError: (error) =>
          handleAxiosError(error, setError, true, t("errors.imageGeneric")),
      }
    );
  };

  const submit = (data: PartnerFormData) => {
    // Le schéma garantit la présence du fichier.
    const [imageFile] = data.imageFile;

    if (savedPartner) {
      sendImage(savedPartner.id, imageFile);
      return;
    }

    addPartner.mutate(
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
        onSuccess: (partner) => sendImage(partner.id, imageFile),
        onError: (error) =>
          handleAxiosError(error, setError, true, t("errors.addGeneric")),
      }
    );
  };
  return (
    <Card className="mx-auto max-w-2xl">
      <CardContent>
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
                  readOnly={!!savedPartner}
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
                  readOnly={!!savedPartner}
                  aria-invalid={!!errors.url}
                  {...register("url")}
                />
                <FieldError errors={errors.url ? [errors.url] : undefined} />
              </FieldContent>
            </Field>
            <Field data-invalid={!!errors.imageFile}>
              <FieldLabel htmlFor="partner-image">
                {t("form.image.label")}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="partner-image"
                  type="file"
                  accept={PARTNER_IMAGE_TYPES.join(", ")}
                  aria-invalid={!!errors.imageFile}
                  {...register("imageFile")}
                />
                <FieldDescription>{t("form.image.hint")}</FieldDescription>
                <FieldError
                  errors={errors.imageFile ? [errors.imageFile] : undefined}
                />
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
                    readOnly={!!savedPartner}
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
          {savedPartner && uploadImage.isError && (
            <p role="alert" className="mt-6 text-sm text-destructive">
              {t("errors.imageOnly")}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <LoadingButton
              type="submit"
              isBusy={addPartner.isPending || uploadImage.isPending}
              label={t(savedPartner ? "actions.sendImage" : "actions.add")}
              busyLabel={t("actions.sending")}
              icon={<Save className="h-4 w-4" />}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleSubmit((data) =>
                setPreview({
                  date: new Date().toISOString(),
                  imageUrl: URL.createObjectURL(data.imageFile[0]),
                })
              )}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t("actions.preview")}
            </Button>
          </div>
        </form>
        <Dialog
          open={preview !== null}
          onOpenChange={(open) => {
            if (!open) setPreview(null);
          }}
        >
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>{t("actions.preview")}</DialogTitle>
              <DialogDescription>{t("form.notice")}</DialogDescription>
            </DialogHeader>
            {preview !== null && (
              <PartnerDetailView
                headingLevel="h3"
                partner={{
                  title: values.title?.trim() ?? "",
                  url: values.url?.trim() ?? "",
                  description: previewDescription ?? "",
                  imageUrl: preview.imageUrl,
                  createdAt: preview.date,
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
