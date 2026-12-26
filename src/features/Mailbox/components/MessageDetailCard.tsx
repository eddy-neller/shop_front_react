import type { ReactNode } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReceivedMessage } from "@/features/Mailbox/types/mailbox";
import { memberName } from "@/features/Mailbox/utils/memberName";
import { useNow } from "@/lib/time/useNow";
import { diffForHumans } from "@/lib/utils/helper";

interface MessageDetailCardProps {
  readonly message: Pick<
    ReceivedMessage,
    "subject" | "body" | "sender" | "createdAt"
  > &
    Partial<Pick<ReceivedMessage, "state">>;
  // Répondre, archiver… ; absents de l'aperçu.
  readonly actions?: ReactNode;
}

// Un message tel que le lit son destinataire, et son aperçu avant l'envoi.
export default function MessageDetailCard({
  message,
  actions,
}: MessageDetailCardProps) {
  const { t, i18n } = useTranslation("mailbox");
  const locale = i18n.language.startsWith("fr") ? "fr" : "en";
  const now = useNow();
  const sender = message.sender;
  const senderName = memberName(sender, t);

  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="wrap-break-word">{message.subject}</CardTitle>
        {actions}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <p>
            <span className="font-semibold">{t("detail.from")} : </span>
            {sender ? (
              <Link
                to={`/public-profile/${sender.userAccountId}`}
                className="text-primary hover:underline"
              >
                {senderName}
              </Link>
            ) : (
              senderName
            )}
          </p>
          <p>
            <span className="font-semibold">{t("detail.date")} : </span>
            {diffForHumans(message.createdAt, now, locale)}
          </p>
        </div>
        <p className="whitespace-pre-line wrap-break-word">{message.body}</p>
        {message.state && (
          <p className="text-right text-sm text-muted-foreground">
            <span className="font-semibold">{t("detail.state")} : </span>
            {t(`detail.states.${message.state}`)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
