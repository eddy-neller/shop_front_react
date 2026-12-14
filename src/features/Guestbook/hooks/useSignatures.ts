import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addSignature,
  getSignatures,
} from "@/features/Guestbook/lib/api/signatures";
import type {
  Signature,
  SignatureCreatePayload,
} from "@/features/Guestbook/types/signature";
import type { PaginatedResult } from "@/lib/api/pagination";
import { guestbookKeys } from "@/lib/utils/queryKeys";

export const SIGNATURES_PER_PAGE = 6;

// Page `page` (à partir de 1) du livre d'or, messages les plus récents d'abord.
export const useSignatures = (page: number) => {
  const params = {
    page,
    itemsPerPage: SIGNATURES_PER_PAGE,
    order: { createdAt: "desc" as const },
  };

  return useQuery<PaginatedResult<Signature>>({
    queryKey: guestbookKeys.signatures(params),
    queryFn: () => getSignatures(params),
  });
};

// Signe le livre d'or ; la liste est rechargée pour afficher le nouveau message.
export const useAddSignature = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SignatureCreatePayload) => addSignature(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: guestbookKeys.all }),
  });
};
