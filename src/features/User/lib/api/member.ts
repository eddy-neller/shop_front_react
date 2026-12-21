import httpClient from "@/lib/api/httpClient";
import type {
  CommunityMember,
  CommunityMemberProfileUpdatePayload,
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
