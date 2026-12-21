import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  getMyMember,
  updateMyMemberProfile,
} from "@/features/User/lib/api/member";
import type { CommunityMemberProfileUpdatePayload } from "@/features/User/types/member";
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

export const useUpdateMyMemberProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CommunityMemberProfileUpdatePayload) =>
      updateMyMemberProfile(data),
    // Le PATCH renvoie le profil à jour : rangé sous le compte qu'il décrit,
    // même si la session a changé pendant la requête.
    onSuccess: (member) => {
      queryClient.setQueryData(memberKeys.me(member.userAccountId), member);
    },
  });
};
