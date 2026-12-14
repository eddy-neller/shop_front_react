import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawSites from "@/features/Portfolio/__tests__/fixtures/sites.json";
import rawSite from "@/features/Portfolio/__tests__/fixtures/site.json";
import type { Site, SiteSummary } from "@/features/Portfolio/types/site";
import {
  getSite,
  getSites,
  incrementSiteClick,
} from "@/features/Portfolio/lib/api/sites";

vi.mock("@/lib/api/httpClient", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockGet = httpClient.get as Mock;
const mockPatch = httpClient.patch as Mock;
const sites: SiteSummary[] = rawSites;
const site: Site = rawSite;

describe("portfolio sites api", () => {
  it("should load a page of sites with its totals", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(sites, 200, "OK", {
        "x-total-count": "20",
        "x-total-pages": "2",
      })
    );
    const params = {
      page: 2,
      itemsPerPage: 12,
      order: { date: "desc" as const },
    };

    const result = await getSites(params);

    expect(mockGet).toHaveBeenCalledWith("/community/sites", { params });
    expect(result).toEqual({ items: sites, totalItems: 20, totalPages: 2 });
  });

  it("should load one site by id", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(site));

    const result = await getSite(site.id);

    expect(mockGet).toHaveBeenCalledWith(`/community/sites/${site.id}`);
    expect(result).toEqual(site);
  });

  it("should count a click as a merge-patch request", async () => {
    mockPatch.mockResolvedValueOnce(makeAxiosResponse(null, 204));

    await incrementSiteClick(site.id);

    expect(mockPatch).toHaveBeenCalledWith(
      `/community/sites/${site.id}/increment`,
      {},
      { headers: { "Content-Type": "application/merge-patch+json" } }
    );
  });
});
