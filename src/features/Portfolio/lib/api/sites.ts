import httpClient from "@/lib/api/httpClient";
import {
  readPaginationHeaders,
  type PaginatedResult,
} from "@/lib/api/pagination";
import type {
  Site,
  SiteListParams,
  SiteSummary,
} from "@/features/Portfolio/types/site";

export const getSites = async (
  params: SiteListParams
): Promise<PaginatedResult<SiteSummary>> => {
  const response = await httpClient.get<SiteSummary[]>("/community/sites", {
    params,
  });

  return readPaginationHeaders(response.data, response.headers);
};

export const getSite = async (id: string): Promise<Site> => {
  const response = await httpClient.get<Site>(`/community/sites/${id}`);

  return response.data;
};

// Compte un clic sur le lien du site ; le back répond 204 sans corps.
export const incrementSiteClick = async (id: string): Promise<void> => {
  await httpClient.patch(
    `/community/sites/${id}/increment`,
    {},
    { headers: { "Content-Type": "application/merge-patch+json" } }
  );
};
