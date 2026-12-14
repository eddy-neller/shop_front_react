import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  Signature,
  SignatureCreatePayload,
  SignatureListParams,
} from "@/features/Guestbook/types/signature";

export const getSignatures = async (
  params: SignatureListParams
): Promise<PaginatedResult<Signature>> => {
  const response = await httpClient.get<Signature[]>("/community/signatures", {
    params,
  });

  return readPaginationHeaders(response.data, response.headers);
};

export const addSignature = async (
  payload: SignatureCreatePayload
): Promise<Signature> => {
  const response = await httpClient.post<Signature>(
    "/community/signatures",
    payload
  );

  return response.data;
};
