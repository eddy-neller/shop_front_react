import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import type { AuthUser } from "@/features/User/types/user";
import {
  addPartner,
  getPartner,
  getPartners,
  incrementPartnerClick,
} from "@/features/Partner/lib/api/partners";
import type { PartnerCreatePayload } from "@/features/Partner/types/partner";
import { partnerKeys } from "@/lib/utils/queryKeys";

export const PARTNERS_PER_PAGE = 6;

// La réponse publique varie aussi selon le compte : propositions et champs privés.
export const usePartners = (page: number) => {
  const userId = useAuthUser<AuthUser>()?.id;
  const params = {
    page,
    itemsPerPage: PARTNERS_PER_PAGE,
    order: { nbClic: "desc" as const },
  };

  return useQuery({
    queryKey: partnerKeys.partners(userId, params),
    queryFn: ({ signal }) => getPartners(params, signal),
  });
};

export const usePartner = (id: string | undefined) => {
  const userId = useAuthUser<AuthUser>()?.id;

  return useQuery({
    queryKey: partnerKeys.partner(userId, id),
    queryFn: ({ signal }) => {
      if (!id) throw new Error("ID not found.");
      return getPartner(id, signal);
    },
    enabled: !!id,
  });
};

export const useAddPartner = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUser<AuthUser>()?.id;

  return useMutation({
    mutationFn: (payload: PartnerCreatePayload) => addPartner(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: partnerKeys.viewer(userId) }),
  });
};

export const usePartnerClick = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => incrementPartnerClick(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: partnerKeys.all }),
  });
};
