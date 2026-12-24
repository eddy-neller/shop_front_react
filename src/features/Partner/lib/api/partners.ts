import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  Partner,
  PartnerCreatePayload,
  PartnerListParams,
  PartnerSummary,
} from "@/features/Partner/types/partner";

export const getPartners = async (
  params: PartnerListParams,
  signal?: AbortSignal
): Promise<PaginatedResult<PartnerSummary>> => {
  const response = await httpClient.get<PartnerSummary[]>(
    "/community/partners",
    { params, signal }
  );

  return readPaginationHeaders(response.data, response.headers);
};

export const getPartner = async (
  id: string,
  signal?: AbortSignal
): Promise<Partner> => {
  const response = await httpClient.get<Partner>(`/community/partners/${id}`, {
    signal,
  });

  return response.data;
};

export const addPartner = async (
  payload: PartnerCreatePayload
): Promise<Partner> => {
  const response = await httpClient.post<Partner>(
    "/community/partners",
    payload
  );

  return response.data;
};

// Permis au propriétaire tant que sa proposition est en attente.
export const uploadPartnerImage = async (
  id: string,
  imageFile: File
): Promise<Partner> => {
  const formData = new FormData();
  formData.append("imageFile", imageFile);

  const response = await httpClient.post<Partner>(
    `/community/partners/${id}/image`,
    formData
  );

  return response.data;
};

// Le compteur ne renvoie aucun corps (204).
export const incrementPartnerClick = async (id: string): Promise<void> => {
  await httpClient.patch(
    `/community/partners/${id}/increment`,
    {},
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );
};
