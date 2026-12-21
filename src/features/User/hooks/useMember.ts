import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  getMyMember,
  updateMyMemberProfile,
  updateMyMemberUserbar,
} from "@/features/User/lib/api/member";
import type {
  CommunityMember,
  CommunityMemberProfileUpdatePayload,
} from "@/features/User/types/member";
import { memberKeys } from "@/lib/utils/queryKeys";

// Profil public du compte connecté : pseudo, citation, signature, userbar.
export const useMyMember = () => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: memberKeys.me(userId),
    queryFn: ({ signal }) => getMyMember(signal),
    enabled: !!userId,
  });
};

// Le back renvoie le profil à jour : rangé sous le compte qu'il décrit, même
// si la session a changé pendant la requête.
const useStoreMyMember = () => {
  const queryClient = useQueryClient();

  return (member: CommunityMember) => {
    queryClient.setQueryData(memberKeys.me(member.userAccountId), member);
  };
};

export const useUpdateMyMemberProfile = () => {
  const storeMember = useStoreMyMember();

  return useMutation({
    mutationFn: (data: CommunityMemberProfileUpdatePayload) =>
      updateMyMemberProfile(data),
    onSuccess: storeMember,
  });
};

export const useUpdateMyMemberUserbar = () => {
  const storeMember = useStoreMyMember();

  return useMutation({
    mutationFn: (userbarFile: File) => updateMyMemberUserbar(userbarFile),
    onSuccess: storeMember,
  });
};
