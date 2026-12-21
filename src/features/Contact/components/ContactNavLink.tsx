import { Link } from "react-router";
import { Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAV_ITEM_CLASS } from "@/components/layout/navItems";
import { useReceivedContactCount } from "@/features/Contact/hooks/useContacts";
import { cn } from "@/lib/utils";

// Lien de la barre vers les contacts, avec le nombre de demandes en attente.
export default function ContactNavLink() {
  const { t } = useTranslation("contact");
  const { data: count = 0 } = useReceivedContactCount();

  return (
    <Link
      to={count > 0 ? "/user/contact?tab=received" : "/user/contact"}
      className={cn(NAV_ITEM_CLASS, "relative hidden w-11 px-0 sm:inline-flex")}
      aria-label={t("nav.badge", { count })}
      title={t("nav.contacts")}
    >
      <Users className="h-5 w-5" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1 text-center text-xs font-semibold leading-5 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
