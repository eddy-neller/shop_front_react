import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  Contact,
  ContactAnswerPayload,
  ContactCount,
  ContactCreatePayload,
  ContactListParams,
} from "@/features/Contact/types/contact";

const getContactPage = async (
  url: string,
  params: ContactListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<Contact>> => {
  const response = await httpClient.get<Contact[]>(url, { params, signal });

  return readPaginationHeaders(response.data, response.headers);
};

// Les contacts acceptés, envoyés comme reçus, les plus récents d'abord.
export const getContacts = (params: ContactListParams, signal?: AbortSignal) =>
  getContactPage("/community/contacts", params, signal);

export const getReceivedContacts = (
  params: ContactListParams,
  signal?: AbortSignal
) => getContactPage("/community/contacts/received", params, signal);

export const getSentContacts = (
  params: ContactListParams,
  signal?: AbortSignal
) => getContactPage("/community/contacts/sent", params, signal);

// Les demandes qui attendent la réponse du membre.
export const getReceivedContactCount = async (
  signal?: AbortSignal
): Promise<number> => {
  const response = await httpClient.get<ContactCount>(
    "/community/contacts/received/count",
    { signal }
  );

  return response.data.count;
};

export const addContact = async (
  payload: ContactCreatePayload
): Promise<Contact> => {
  const response = await httpClient.post<Contact>(
    "/community/contacts",
    payload
  );

  return response.data;
};

export const answerContact = async (
  id: string,
  payload: ContactAnswerPayload
): Promise<Contact> => {
  const response = await httpClient.patch<Contact>(
    `/community/contacts/${id}`,
    payload,
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );

  return response.data;
};

// Retire une demande, ou rompt un contact accepté. Aucun corps en retour (204).
export const deleteContact = async (id: string): Promise<void> => {
  await httpClient.delete(`/community/contacts/${id}`);
};
