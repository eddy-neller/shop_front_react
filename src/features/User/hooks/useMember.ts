import { useQuery } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { getMyMember } from "@/features/User/lib/api/member";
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
