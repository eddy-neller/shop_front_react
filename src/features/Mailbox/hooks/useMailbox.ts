import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  changeReceivedMessageState,
  deleteReceivedMessage,
  getReceivedMessage,
  getReceivedMessageCount,
  getReceivedMessages,
  moderateReceivedMessages,
  sendMessage,
} from "@/features/Mailbox/lib/api/mailbox";
import type {
  MailboxTab,
  MessageState,
  ReceivedMessageListParams,
  ReceivedMessageModerationPayload,
  SentMessageCreatePayload,
} from "@/features/Mailbox/types/mailbox";
import { mailboxKeys } from "@/lib/utils/queryKeys";

export const MESSAGES_PER_PAGE = 30;
// Une boîte est pleine à 80 messages non lus : une page de l'API les contient
// tous (100 au plus).
export const UNREAD_LIMIT = 100;
// Le compteur de la navigation se relit toutes les 30 s, comme sur en_develop.
export const MAILBOX_COUNT_INTERVAL = 30_000;

const TAB_STATE: Record<Exclude<MailboxTab, "inbox">, MessageState> = {
  archived: "archived",
  deleted: "deleted",
};

const useReceivedPage = (params: ReceivedMessageListParams, enabled = true) => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: mailboxKeys.received(userId, params),
    queryFn: ({ signal }) => getReceivedMessages(params, signal),
    enabled: enabled && !!userId,
  });
};

// Les messages d'un onglet. La boîte de réception est celle d'en_develop, non
// lus et lus ; l'API ne filtrant que sur un état, ses non lus (80 au plus)
// viennent tous en tête de la première page, puis les lus, paginés.
export const useMailboxMessages = (tab: MailboxTab, page: number) => {
  const isInbox = tab === "inbox";
  const unread = useReceivedPage(
    { page: 1, itemsPerPage: UNREAD_LIMIT, state: "unread" },
    isInbox && page === 1
  );
  const listed = useReceivedPage({
    page,
    itemsPerPage: MESSAGES_PER_PAGE,
    state: isInbox ? "read" : TAB_STATE[tab],
  });
  const withUnread = isInbox && page === 1;

  return {
    items: [
      ...(withUnread ? (unread.data?.items ?? []) : []),
      ...(listed.data?.items ?? []),
    ],
    totalPages: listed.data?.totalPages ?? 1,
    isPending: listed.isPending || (withUnread && unread.isPending),
    isError: listed.isError || (withUnread && unread.isError),
  };
};

export const useReceivedMessage = (id: string | undefined) => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: mailboxKeys.message(userId, id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getReceivedMessage(id, signal);
    },
    enabled: !!id && !!userId,
  });
};

export const useUnreadMessageCount = () => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: mailboxKeys.count(userId, "unread"),
    queryFn: ({ signal }) => getReceivedMessageCount("unread", signal),
    refetchInterval: MAILBOX_COUNT_INTERVAL,
    enabled: !!userId,
  });
};

// Un message qui change d'état change les onglets et le compteur : on relit
// toute la messagerie du membre connecté.
const useInvalidateMailbox = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUser()?.id;

  return () =>
    queryClient.invalidateQueries({ queryKey: mailboxKeys.mine(userId) });
};

export const useChangeMessageState = () => {
  const invalidate = useInvalidateMailbox();

  return useMutation({
    mutationFn: ({ id, state }: { id: string; state: MessageState }) =>
      changeReceivedMessageState(id, { state }),
    onSuccess: invalidate,
  });
};

export const useModerateMessages = () => {
  const invalidate = useInvalidateMailbox();

  return useMutation({
    mutationFn: (payload: ReceivedMessageModerationPayload) =>
      moderateReceivedMessages(payload),
    onSuccess: invalidate,
  });
};

export const useDeleteMessage = () => {
  const invalidate = useInvalidateMailbox();

  return useMutation({
    mutationFn: (id: string) => deleteReceivedMessage(id),
    onSuccess: invalidate,
  });
};

export const useSendMessage = () => {
  const invalidate = useInvalidateMailbox();

  return useMutation({
    mutationFn: (payload: SentMessageCreatePayload) => sendMessage(payload),
    onSuccess: invalidate,
  });
};
