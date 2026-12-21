import { Link } from "react-router";
import { MessageSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAV_ITEM_CLASS } from "@/components/layout/navItems";
import { useUnreadMessageCount } from "@/features/Mailbox/hooks/useMailbox";
import { cn } from "@/lib/utils";

// Lien de la barre vers la messagerie, avec le nombre de messages non lus.
export default function MailboxNavLink() {
  const { t } = useTranslation("mailbox");
  const { data: count = 0 } = useUnreadMessageCount();

  return (
    <Link
      to="/user/mailbox"
      className={cn(NAV_ITEM_CLASS, "relative hidden w-11 px-0 sm:inline-flex")}
      aria-label={t("nav.badge", { count })}
      title={t("nav.mailbox")}
    >
      <MessageSquare className="h-5 w-5" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1 text-center text-xs font-semibold leading-5 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
