import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  getMember,
  getMyMember,
  getOtherMembers,
  updateMyMemberProfile,
  updateMyMemberUserbar,
} from "@/features/User/lib/api/member";
import type {
  CommunityMember,
  CommunityMemberProfileUpdatePayload,
  OtherMembersParams,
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

// Profil public d'un membre quelconque, lisible sans compte.
export const useMember = (userAccountId: string | undefined) =>
  useQuery({
    queryKey: memberKeys.detail(userAccountId),
    queryFn: ({ signal }) => {
      if (!userAccountId) {
        throw new Error("ID not found.");
      }

      return getMember(userAccountId, signal);
    },
    enabled: !!userAccountId,
  });

// L'annuaire des autres membres, réservé aux comptes connectés. Pendant une
// nouvelle recherche, la page précédente reste affichée au lieu de disparaître.
export const useOtherMembers = (params: OtherMembersParams) => {
  const userId = useAuthUser()?.id;

  return useQuery({
    queryKey: memberKeys.others(userId, params),
    queryFn: ({ signal }) => getOtherMembers(params, signal),
    enabled: !!userId,
    placeholderData: keepPreviousData,
  });
};

// Le back renvoie le profil à jour : rangé sous le compte qu'il décrit, même
// si la session a changé pendant la requête. La fiche publique du membre, lue
// à part, est à relire.
const useStoreMyMember = () => {
  const queryClient = useQueryClient();

  return (member: CommunityMember) => {
    queryClient.setQueryData(memberKeys.me(member.userAccountId), member);
    void queryClient.invalidateQueries({
      queryKey: memberKeys.detail(member.userAccountId),
    });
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
