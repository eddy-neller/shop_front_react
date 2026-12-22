import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  addContact,
  answerContact,
  deleteContact,
  getContacts,
  getReceivedContactCount,
  getReceivedContacts,
  getSentContacts,
} from "@/features/Contact/lib/api/contacts";
import type {
  ContactAnswerPayload,
  ContactCreatePayload,
  ContactListParams,
  ContactTab,
} from "@/features/Contact/types/contact";
import { contactKeys } from "@/lib/utils/queryKeys";

export const CONTACTS_PER_PAGE = 12;
// Le compteur de la navigation se relit toutes les 30 s, comme sur en_develop.
export const CONTACT_COUNT_INTERVAL = 30_000;

// Paramètres de chaque onglet. Les demandes reçues sont celles qui attendent
// une réponse ; les envoyées, celles encore ouvertes, en attente ou ignorées,
// comme sur en_develop : acceptée, une demande est devenue un contact.
const tabParams = (tab: ContactTab, page: number): ContactListParams => {
  const params = { page, itemsPerPage: CONTACTS_PER_PAGE };

  if (tab === "received") return { ...params, state: "asked" };
  if (tab === "sent") return { ...params, state: ["asked", "ignored"] };
  return params;
};

const TAB_FETCHERS = {
  accepted: getContacts,
  received: getReceivedContacts,
  sent: getSentContacts,
} as const;

export const useContacts = (tab: ContactTab, page: number) => {
  const userId = useAuthUser()?.id;
  const params = tabParams(tab, page);

  return useQuery({
    queryKey: contactKeys.list(userId, tab, params),
    queryFn: ({ signal }) => TAB_FETCHERS[tab](params, signal),
    enabled: !!userId,
  });
};

// Un membre a 50 contacts au plus : une page de l'API (100 au plus) les
// contient tous. Sert au choix des destinataires d'un message.
export const ALL_CONTACTS_LIMIT = 100;

export const useAllContacts = () => {
  const userId = useAuthUser()?.id;
  const params = { page: 1, itemsPerPage: ALL_CONTACTS_LIMIT };

  return useQuery({
    queryKey: contactKeys.list(userId, "accepted", params),
    queryFn: ({ signal }) => getContacts(params, signal),
    enabled: !!userId,
  });
};

export const useReceivedContactCount = () => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: contactKeys.receivedCount(userId),
    queryFn: ({ signal }) => getReceivedContactCount(signal),
    refetchInterval: CONTACT_COUNT_INTERVAL,
    enabled: !!userId,
  });
};

// Une demande change les trois onglets et le compteur : on relit tout le
// carnet du membre connecté.
const useInvalidateContacts = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUser()?.id;

  return () =>
    queryClient.invalidateQueries({ queryKey: contactKeys.mine(userId) });
};

export const useAddContact = () => {
  const invalidate = useInvalidateContacts();

  return useMutation({
    mutationFn: (payload: ContactCreatePayload) => addContact(payload),
    onSuccess: invalidate,
  });
};

export const useAnswerContact = () => {
  const invalidate = useInvalidateContacts();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ContactAnswerPayload;
    }) => answerContact(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteContact = () => {
  const invalidate = useInvalidateContacts();

  return useMutation({
    mutationFn: (id: string) => deleteContact(id),
    onSuccess: invalidate,
  });
};
