// Un membre d'une demande de contact. `username` vaut `null` tant que son
// pseudo n'est pas arrivé dans service_community. Ni avatar ni rôles, que le
// service ne connaît pas.
export interface ContactMember {
  userAccountId: string;
  username: string | null;
}

export type ContactState = "asked" | "accepted" | "ignored";

// Une seule demande entre deux membres, quel qu'en soit le sens : `requester`
// l'a envoyée, `recipient` l'a reçue. Acceptée, elle devient un contact.
export interface Contact {
  id: string;
  state: ContactState;
  requester: ContactMember;
  recipient: ContactMember;
  createdAt: string;
  updatedAt: string;
}

export interface ContactCount {
  count: number;
}

export interface ContactCreatePayload {
  recipientId: string;
}

// La réponse du destinataire, une seule fois.
export interface ContactAnswerPayload {
  state: "accepted" | "ignored";
}

export interface ContactListParams {
  page: number;
  itemsPerPage: number;
  // Un état, ou plusieurs (`state[]=asked&state[]=ignored`).
  state?: ContactState | ContactState[];
}

// Onglets de la page des contacts, gardés dans l'URL (`?tab=received`).
export type ContactTab = "accepted" | "received" | "sent";
