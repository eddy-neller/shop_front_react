// Un membre de la messagerie. `username` vaut `null` tant que son pseudo
// n'est pas arrivé dans service_community. Ni avatar ni rôles.
export interface MailboxMember {
  userAccountId: string;
  username: string | null;
}

// `deleted` est la corbeille : le message y reste jusqu'à sa suppression.
export type MessageState = "unread" | "read" | "archived" | "deleted";

// La copie d'un message dans la boîte de son destinataire.
export interface ReceivedMessage {
  id: string;
  state: MessageState;
  subject: string;
  body: string;
  // Absent quand le compte de l'auteur a été supprimé.
  sender?: MailboxMember | null;
  createdAt: string;
  updatedAt: string;
}

export interface SentMessage {
  id: string;
  subject: string;
  body: string;
  recipients: MailboxMember[];
  createdAt: string;
}

export interface MessageCount {
  count: number;
}

export interface SentMessageCreatePayload {
  recipientIds: string[];
  subject: string;
  body: string;
}

export interface ReceivedMessageStatePayload {
  state: MessageState;
}

export interface ReceivedMessageModerationPayload {
  state: MessageState;
  messages: string[];
}

export interface ReceivedMessageListParams {
  page: number;
  itemsPerPage: number;
  // Un état, ou plusieurs (`state[]=unread&state[]=read`).
  state?: MessageState | MessageState[];
}

// Onglets de la boîte, gardés dans l'URL (`?tab=archived`).
export type MailboxTab = "inbox" | "archived" | "deleted";
