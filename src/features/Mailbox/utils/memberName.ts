import type { TFunction } from "i18next";
import type { MailboxMember } from "@/features/Mailbox/types/mailbox";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

// Nom affiché d'un membre : « Ancien membre » une fois son compte supprimé,
// « Membre » tant que son pseudo n'est pas arrivé dans le service.
export const memberName = (
  member: MailboxMember | null | undefined,
  t: TFunction<"mailbox">
): string => {
  if (!member) return t("member.unknown");
  if (!member.username) return t("member.anonymous");
  return coupeMot(supRepLettre(member.username), 15);
};

// Onglets de la boîte, gardés dans l'URL (`?tab=archived`).
const MAILBOX_TABS = ["inbox", "archived", "deleted"] as const;

export const readMailboxTab = (
  searchParams: URLSearchParams
): (typeof MAILBOX_TABS)[number] => {
  const tab = searchParams.get("tab");
  return MAILBOX_TABS.find((candidate) => candidate === tab) ?? "inbox";
};
