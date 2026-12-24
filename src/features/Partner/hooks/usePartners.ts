import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import {
  addPartner,
  getPartner,
  getPartners,
  incrementPartnerClick,
  uploadPartnerImage,
} from "@/features/Partner/lib/api/partners";
import type {
  PartnerCreatePayload,
  PartnerImagePayload,
} from "@/features/Partner/types/partner";
import { partnerKeys } from "@/lib/utils/queryKeys";

export const PARTNERS_PER_PAGE = 6;

// Partenaires publiés seulement, même pour leur propriétaire ou l'administrateur ;
// la réponse varie encore selon le compte (champs privés).
export const usePartners = (page: number) => {
  const userId = useAuthUser()?.id;
  const params = {
    page,
    itemsPerPage: PARTNERS_PER_PAGE,
    order: { nbClic: "desc" as const },
    published: true,
  };

  return useQuery({
    queryKey: partnerKeys.partners(userId, params),
    queryFn: ({ signal }) => getPartners(params, signal),
  });
};

export const usePartner = (id: string | undefined) => {
  const userId = useAuthUser()?.id;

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
  const userId = useAuthUser()?.id;

  return useMutation({
    mutationFn: (payload: PartnerCreatePayload) => addPartner(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: partnerKeys.viewer(userId) }),
  });
};

export const useUploadPartnerImage = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUser()?.id;

  return useMutation({
    mutationFn: ({ id, imageFile }: PartnerImagePayload) =>
      uploadPartnerImage(id, imageFile),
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
