import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  MessageCount,
  MessageState,
  ReceivedMessage,
  ReceivedMessageListParams,
  ReceivedMessageModerationPayload,
  ReceivedMessageStatePayload,
  SentMessage,
  SentMessageCreatePayload,
} from "@/features/Mailbox/types/mailbox";

const MERGE_PATCH = {
  headers: { "Content-Type": "application/merge-patch+json" },
};

// La boîte du membre connecté, les plus récents d'abord ; tous les états sans
// `state`.
export const getReceivedMessages = async (
  params: ReceivedMessageListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<ReceivedMessage>> => {
  const response = await httpClient.get<ReceivedMessage[]>(
    "/community/mailbox/received",
    { params, signal }
  );

  return readPaginationHeaders(response.data, response.headers);
};

// Le lire ne le marque pas lu : c'est un PATCH.
export const getReceivedMessage = async (
  id: string,
  signal?: AbortSignal
): Promise<ReceivedMessage> => {
  const response = await httpClient.get<ReceivedMessage>(
    `/community/mailbox/received/${id}`,
    { signal }
  );

  return response.data;
};

export const getReceivedMessageCount = async (
  state?: MessageState,
  signal?: AbortSignal
): Promise<number> => {
  const response = await httpClient.get<MessageCount>(
    "/community/mailbox/received/count",
    { params: state ? { state } : undefined, signal }
  );

  return response.data.count;
};

export const changeReceivedMessageState = async (
  id: string,
  payload: ReceivedMessageStatePayload
): Promise<ReceivedMessage> => {
  const response = await httpClient.patch<ReceivedMessage>(
    `/community/mailbox/received/${id}`,
    payload,
    MERGE_PATCH
  );

  return response.data;
};

// Trente messages au plus, tous ou aucun.
export const moderateReceivedMessages = async (
  payload: ReceivedMessageModerationPayload
): Promise<void> => {
  await httpClient.post("/community/mailbox/received/moderate", payload);
};

// Suppression définitive, de la seule boîte du membre (204).
export const deleteReceivedMessage = async (id: string): Promise<void> => {
  await httpClient.delete(`/community/mailbox/received/${id}`);
};

// Un à huit destinataires, tous ou aucun.
export const sendMessage = async (
  payload: SentMessageCreatePayload
): Promise<SentMessage> => {
  const response = await httpClient.post<SentMessage>(
    "/community/mailbox/sent",
    payload
  );

  return response.data;
};
