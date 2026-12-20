import httpClient from "@/lib/api/httpClient";
import type { CommunityMember } from "@/features/User/types/member";

export const getMyMember = async (
  signal?: AbortSignal
): Promise<CommunityMember> => {
  const response = await httpClient.get<CommunityMember>(
    "/community/members/me",
    { signal }
  );

  return response.data;
};
