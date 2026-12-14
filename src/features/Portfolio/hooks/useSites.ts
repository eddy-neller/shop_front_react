import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSite,
  getSites,
  incrementSiteClick,
} from "@/features/Portfolio/lib/api/sites";
import type { Site, SiteSummary } from "@/features/Portfolio/types/site";
import type { PaginatedResult } from "@/lib/api/pagination";
import { portfolioKeys } from "@/lib/utils/queryKeys";

export const SITES_PER_PAGE = 12;

// Page `page` (à partir de 1) du portfolio, réalisations les plus récentes d'abord.
export const useSites = (page: number) => {
  const params = {
    page,
    itemsPerPage: SITES_PER_PAGE,
    order: { date: "desc" as const },
  };

  return useQuery<PaginatedResult<SiteSummary>>({
    queryKey: portfolioKeys.sites(params),
    queryFn: () => getSites(params),
  });
};

export const useSite = (id: string | undefined) => {
  return useQuery<Site>({
    queryKey: portfolioKeys.site(id),
    queryFn: () => {
      if (!id) {
        throw new Error("ID not found.");
      }

      return getSite(id);
    },
    enabled: !!id,
  });
};

// Compte un clic sur le lien d'un site, puis recharge son compteur.
export const useSiteClick = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => incrementSiteClick(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all }),
  });
};
