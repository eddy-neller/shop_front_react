import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  CommunityMember,
  CommunityMemberProfileUpdatePayload,
  OtherMembersParams,
} from "@/features/User/types/member";

export const getMyMember = async (
  signal?: AbortSignal
): Promise<CommunityMember> => {
  const response = await httpClient.get<CommunityMember>(
    "/community/members/me",
    { signal }
  );

  return response.data;
};

export const getMember = async (
  userAccountId: string,
  signal?: AbortSignal
): Promise<CommunityMember> => {
  const response = await httpClient.get<CommunityMember>(
    `/community/members/${userAccountId}`,
    { signal }
  );

  return response.data;
};

// L'annuaire : tous les membres actifs sauf le compte connecté, par pseudo.
// Une recherche vide n'est pas envoyée : elle ne filtrerait rien.
export const getOtherMembers = async (
  { q, ...params }: OtherMembersParams,
  signal?: AbortSignal
): Promise<PaginatedResult<CommunityMember>> => {
  const response = await httpClient.get<CommunityMember[]>(
    "/community/members/others",
    {
      params: {
        ...params,
        q: q?.trim() || undefined,
        order: { username: "asc" },
      },
      signal,
    }
  );

  return readPaginationHeaders(response.data, response.headers);
};

export const updateMyMemberProfile = async (
  data: CommunityMemberProfileUpdatePayload
): Promise<CommunityMember> => {
  const response = await httpClient.patch<CommunityMember>(
    "/community/members/me",
    data,
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );

  return response.data;
};

export const updateMyMemberUserbar = async (
  userbarFile: File
): Promise<CommunityMember> => {
  const formData = new FormData();
  formData.append("userbarFile", userbarFile);

  const response = await httpClient.post<CommunityMember>(
    "/community/members/me/userbar",
    formData
  );

  return response.data;
};
