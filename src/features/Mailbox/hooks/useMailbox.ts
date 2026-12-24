import {
  hashKey,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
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
// Le compteur de la navigation se relit toutes les 30 s, comme sur en_develop.
export const MAILBOX_COUNT_INTERVAL = 30_000;

// La boîte de réception mêle non lus et lus, comme sur en_develop.
const TAB_STATES: Record<MailboxTab, MessageState | MessageState[]> = {
  inbox: ["unread", "read"],
  archived: "archived",
  deleted: "deleted",
};

// Les messages d'un onglet, les plus récents d'abord.
export const useMailboxMessages = (tab: MailboxTab, page: number) => {
  const userId = useAuthUser()?.id;
  const params: ReceivedMessageListParams = {
    page,
    itemsPerPage: MESSAGES_PER_PAGE,
    state: TAB_STATES[tab],
  };
  const { data, isPending, isFetching, isError } = useQuery({
    queryKey: mailboxKeys.received(userId, params),
    queryFn: ({ signal }) => getReceivedMessages(params, signal),
    enabled: !!userId,
    // Le compteur annonce un nouveau message : la liste ouverte ensuite doit
    // le montrer.
    staleTime: 0,
  });

  return {
    items: data?.items ?? [],
    totalPages: data?.totalPages ?? 1,
    isPending,
    isFetching,
    isError,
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
  const queryClient = useQueryClient();
  const userId = useAuthUser()?.id;

  return useMutation({
    mutationFn: (id: string) => deleteReceivedMessage(id),
    // Le message n'existe plus : relire sa page, encore ouverte, ne donnerait
    // que des 404, et la redirection attendrait la fin de leurs essais.
    onSuccess: (_data, id) => {
      const deletedHash = hashKey(mailboxKeys.message(userId, id));

      return queryClient.invalidateQueries({
        queryKey: mailboxKeys.mine(userId),
        predicate: (query) => query.queryHash !== deletedHash,
      });
    },
  });
};

export const useSendMessage = () => {
  const invalidate = useInvalidateMailbox();

  return useMutation({
    mutationFn: (payload: SentMessageCreatePayload) => sendMessage(payload),
    onSuccess: invalidate,
  });
};
