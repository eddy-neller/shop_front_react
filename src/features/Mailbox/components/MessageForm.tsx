import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { Eye, Send, X } from "lucide-react";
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
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import MessageDetailCard from "@/features/Mailbox/components/MessageDetailCard";
import { useSendMessage } from "@/features/Mailbox/hooks/useMailbox";
import {
  createMessageSchema,
  RECIPIENTS_MAX,
  type MessageFormData,
} from "@/features/Mailbox/schemas/message";
import type { MailboxMember } from "@/features/Mailbox/types/mailbox";
import { memberName } from "@/features/Mailbox/utils/memberName";
import MemberDirectoryPicker from "@/features/User/components/MemberDirectoryPicker";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";
import { cn } from "@/lib/utils";

interface MessageFormProps {
  // Les destinataires déjà choisis : l'auteur du message auquel on répond,
  // ou le membre désigné par le lien qui a ouvert le formulaire.
  readonly defaultRecipients: readonly MailboxMember[];
  readonly defaultValues: Omit<MessageFormData, "recipientIds">;
  // Une réponse garde son destinataire et son sujet, comme sur en_develop.
  readonly isAnswer?: boolean;
  // L'auteur montré dans l'aperçu : le membre connecté.
  readonly sender: MailboxMember;
}

export default function MessageForm({
  defaultRecipients,
  defaultValues,
  isAnswer = false,
  sender,
}: MessageFormProps) {
  const { t } = useTranslation("mailbox");
  const navigate = useNavigate();
  const mutation = useSendMessage();
  const [previewDate, setPreviewDate] = useState<string | null>(null);
  // Le formulaire ne garde que les identifiants ; les noms affichés viennent
  // d'ici, complétés à chaque choix dans l'annuaire.
  const [knownMembers, setKnownMembers] = useState(
    () =>
      new Map(defaultRecipients.map((member) => [member.userAccountId, member]))
  );
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<MessageFormData>({
    resolver: zodResolver(createMessageSchema(t)),
    defaultValues: {
      ...defaultValues,
      recipientIds: defaultRecipients.map((member) => member.userAccountId),
    },
  });
  const subject = useWatch({ control, name: "subject" });
  const body = useWatch({ control, name: "body" });

  const submit = (data: MessageFormData) =>
    mutation.mutate(data, {
      onSuccess: () => {
        toast.success(t("form.success"));
        navigate("/user/mailbox");
      },
      onError: (error) =>
        handleAxiosError(error, setError, true, t("form.error")),
    });

  return (
    <Card className="mx-auto max-w-3xl">
      <CardContent>
        <form
          onSubmit={handleSubmit(submit)}
          noValidate
          className="flex flex-col gap-6"
        >
          <FieldSet data-invalid={!!errors.recipientIds}>
            <FieldLegend>{t("form.recipients.label")}</FieldLegend>
            {!isAnswer && (
              <FieldDescription>{t("form.recipients.help")}</FieldDescription>
            )}
            <Controller
              name="recipientIds"
              control={control}
              render={({ field }) => (
                <>
                  {field.value.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {t("form.recipients.none")}
                    </p>
                  ) : (
                    <ul
                      aria-label={t("form.recipients.chosen")}
                      className="flex flex-wrap gap-2"
                    >
                      {field.value.map((id) => {
                        const name = memberName(knownMembers.get(id), t);

                        return (
                          <li
                            key={id}
                            className="flex items-center gap-1 rounded-full border py-1 pr-1 pl-3 text-sm"
                          >
                            {name}
                            {!isAnswer && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-6 rounded-full"
                                aria-label={t("form.recipients.remove", {
                                  name,
                                })}
                                onClick={() =>
                                  field.onChange(
                                    field.value.filter((value) => value !== id)
                                  )
                                }
                              >
                                <X className="h-3 w-3" aria-hidden="true" />
                              </Button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {!isAnswer && (
                    <MemberDirectoryPicker
                      isDisabled={(member) =>
                        field.value.length >= RECIPIENTS_MAX ||
                        field.value.includes(member.userAccountId)
                      }
                      onPick={(member) => {
                        const picked: MailboxMember = {
                          userAccountId: member.userAccountId,
                          username: member.username,
                        };
                        setKnownMembers((known) =>
                          new Map(known).set(picked.userAccountId, picked)
                        );
                        field.onChange([...field.value, picked.userAccountId]);
                      }}
                    />
                  )}
                </>
              )}
            />
            <FieldError
              errors={errors.recipientIds ? [errors.recipientIds] : undefined}
            />
          </FieldSet>

          <Field data-invalid={!!errors.subject}>
            <FieldLabel htmlFor="mailbox-subject">
              {t("form.subject.label")}
            </FieldLabel>
            <FieldContent>
              <Input
                id="mailbox-subject"
                placeholder={t("form.subject.placeholder")}
                readOnly={isAnswer}
                // Figé comme le destinataire d'une réponse : il en a l'air.
                className={cn(
                  isAnswer &&
                    "cursor-default bg-muted text-muted-foreground dark:bg-muted"
                )}
                aria-invalid={!!errors.subject}
                {...register("subject")}
              />
              <FieldError
                errors={errors.subject ? [errors.subject] : undefined}
              />
            </FieldContent>
          </Field>

          <Field data-invalid={!!errors.body}>
            <FieldLabel htmlFor="mailbox-body">
              {t("form.body.label")}
            </FieldLabel>
            <FieldContent>
              <Textarea
                id="mailbox-body"
                rows={8}
                placeholder={t("form.body.placeholder")}
                aria-invalid={!!errors.body}
                {...register("body")}
              />
              <FieldError errors={errors.body ? [errors.body] : undefined} />
            </FieldContent>
          </Field>

          <div className="flex flex-wrap justify-center gap-3">
            <LoadingButton
              type="submit"
              isBusy={mutation.isPending}
              label={t("form.submit.label")}
              busyLabel={t("form.submit.busy")}
              icon={<Send className="h-4 w-4" />}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleSubmit(() =>
                setPreviewDate(new Date().toISOString())
              )}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t("form.preview")}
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
              <DialogTitle>{t("modal.previewTitle")}</DialogTitle>
              <DialogDescription>
                {t("modal.previewDescription")}
              </DialogDescription>
            </DialogHeader>
            {previewDate !== null && (
              <MessageDetailCard
                message={{
                  subject: subject.trim(),
                  body: body.trim(),
                  sender,
                  createdAt: previewDate,
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
