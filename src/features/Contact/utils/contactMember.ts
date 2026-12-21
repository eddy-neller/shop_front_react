import type {
  Contact,
  ContactMember,
  ContactTab,
} from "@/features/Contact/types/contact";

// L'autre membre de la demande, vu du membre connecté.
export const otherMember = (
  contact: Contact,
  viewerId: string
): ContactMember =>
  contact.requester.userAccountId === viewerId
    ? contact.recipient
    : contact.requester;

const CONTACT_TABS: readonly ContactTab[] = ["accepted", "received", "sent"];

// Onglet gardé dans l'URL (`?tab=received`) ; « Mes contacts » par défaut.
export const readContactTab = (searchParams: URLSearchParams): ContactTab => {
  const tab = searchParams.get("tab");
  return CONTACT_TABS.find((candidate) => candidate === tab) ?? "accepted";
};
