import type { ReactNode } from "react";
import { Link } from "react-router";
import { Check, UserMinus, UserX, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import UserAvatar from "@/features/User/components/UserAvatar";
import type {
  Contact,
  ContactMember,
  ContactTab,
} from "@/features/Contact/types/contact";
import { coupeMot, formatDate, supRepLettre } from "@/lib/utils/helper";

export type ContactAction = "accept" | "ignore" | "cancel" | "delete";

interface ContactCardProps {
  readonly contact: Contact;
  // L'autre membre de la demande.
  readonly member: ContactMember;
  readonly tab: ContactTab;
  readonly onAction: (action: ContactAction, contact: Contact) => void;
  readonly isBusy: boolean;
}

// Un contact ou une demande, avec les actions de son onglet. Le service ne
// connaît ni l'avatar ni la dernière visite : l'avatar montre les initiales.
export default function ContactCard({
  contact,
  member,
  tab,
  onAction,
  isBusy,
}: ContactCardProps) {
  const { t, i18n } = useTranslation("contact");
  const locale = i18n.language.startsWith("fr") ? "fr" : "en";
  const username = member.username
    ? coupeMot(supRepLettre(member.username), 15)
    : t("card.anonymous");
  const date = formatDate(
    tab === "accepted" ? contact.updatedAt : contact.createdAt,
    locale,
    false
  );

  const actionButton = (
    action: ContactAction,
    icon: ReactNode,
    variant: "default" | "outline" | "destructive"
  ) => (
    <Button
      type="button"
      size="icon"
      variant={variant}
      aria-label={t(`actions.${action}.label`, { username })}
      title={t(`actions.${action}.label`, { username })}
      disabled={isBusy}
      onClick={() => onAction(action, contact)}
    >
      {icon}
    </Button>
  );

  return (
    <Card className="h-full gap-3 py-4">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
        <Link
          to={`/public-profile/${member.userAccountId}`}
          className="min-w-0 truncate font-semibold text-primary hover:underline"
        >
          {username}
        </Link>
        <div className="flex shrink-0 gap-1">
          {tab === "accepted" &&
            actionButton(
              "delete",
              <UserMinus aria-hidden="true" />,
              "destructive"
            )}
          {tab === "received" && (
            <>
              {actionButton("accept", <Check aria-hidden="true" />, "default")}
              {actionButton("ignore", <X aria-hidden="true" />, "outline")}
            </>
          )}
          {/* Acceptée, la demande est devenue un contact : elle se retire
              depuis « Mes contacts », plus depuis les demandes envoyées. */}
          {tab === "sent" &&
            contact.state !== "accepted" &&
            actionButton("cancel", <UserX aria-hidden="true" />, "destructive")}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-1 px-4 text-center">
        <UserAvatar username={username} />
        <p className="text-sm text-muted-foreground">
          {tab === "accepted"
            ? t("card.since", { date })
            : t("card.askedAt", { date })}
        </p>
        {/* Une demande ignorée reste « en attente » pour son auteur, comme sur en_develop. */}
        {tab === "sent" && (
          <Badge
            variant={contact.state === "accepted" ? "default" : "secondary"}
          >
            {contact.state === "accepted"
              ? t("card.state.accepted")
              : t("card.state.pending")}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
