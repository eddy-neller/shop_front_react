import { waitFor } from "@testing-library/react";
import { vi, type Mock } from "vitest";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawSites from "@/features/Portfolio/__tests__/fixtures/sites.json";
import rawSite from "@/features/Portfolio/__tests__/fixtures/site.json";
import type {
  Site,
  SiteListParams,
  SiteSummary,
} from "@/features/Portfolio/types/site";
import { portfolioKeys } from "@/lib/utils/queryKeys";

vi.mock("@/features/Portfolio/lib/api/sites", () => ({
  getSites: vi.fn(),
  getSite: vi.fn(),
  incrementSiteClick: vi.fn(),
}));

import {
  getSite,
  getSites,
  incrementSiteClick,
} from "@/features/Portfolio/lib/api/sites";
import {
  SITES_PER_PAGE,
  useSite,
  useSiteClick,
  useSites,
} from "@/features/Portfolio/hooks/useSites";

const mockGetSites = getSites as Mock;
const mockGetSite = getSite as Mock;
const mockIncrementSiteClick = incrementSiteClick as Mock;
const sites: SiteSummary[] = rawSites;
const site: Site = rawSite;

describe("useSites", () => {
  const expectedParams: SiteListParams = {
    page: 2,
    itemsPerPage: SITES_PER_PAGE,
    order: { date: "desc" },
  };

  it("should load the requested page, newest first", async () => {
    const page = { items: sites, totalItems: 20, totalPages: 2 };
    mockGetSites.mockResolvedValueOnce(page);

    const { result, queryClient } = renderHookTest({
      useHook: () => useSites(2),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetSites).toHaveBeenCalledWith(expectedParams);
    expect(result.current.data).toEqual(page);
    expect(
      queryClient.getQueryData(portfolioKeys.sites(expectedParams))
    ).toEqual(page);
  });

  it("should expose the error when loading fails", async () => {
    mockGetSites.mockRejectedValueOnce(
      makeAxiosError(500, "Internal Server Error", {})
    );

    const { result } = renderHookTest({ useHook: () => useSites(1) });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("useSite", () => {
  it("should load the site under its key", async () => {
    mockGetSite.mockResolvedValueOnce(site);

    const { result, queryClient } = renderHookTest({
      useHook: () => useSite(site.id),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetSite).toHaveBeenCalledWith(site.id);
    expect(queryClient.getQueryData(portfolioKeys.site(site.id))).toEqual(site);
  });

  it("should not fetch without an id", () => {
    const { result } = renderHookTest({ useHook: () => useSite(undefined) });

    expect(result.current.fetchStatus).toBe("idle");
    expect(mockGetSite).not.toHaveBeenCalled();
  });

  it("should expose the error when the site cannot be loaded", async () => {
    mockGetSite.mockRejectedValueOnce(makeAxiosError(404, "Not Found", {}));

    const { result } = renderHookTest({ useHook: () => useSite(site.id) });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("useSiteClick", () => {
  it("should count the click and refresh the portfolio", async () => {
    mockIncrementSiteClick.mockResolvedValueOnce(undefined);
    const { result, queryClient } = renderHookTest({
      useHook: () => useSiteClick(site.id),
    });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockIncrementSiteClick).toHaveBeenCalledWith(site.id);
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: portfolioKeys.all,
    });
  });

  it("should not refresh the portfolio when the click is not counted", async () => {
    mockIncrementSiteClick.mockRejectedValueOnce(
      makeAxiosError(429, "Too Many Requests", {})
    );
    const { result, queryClient } = renderHookTest({
      useHook: () => useSiteClick(site.id),
    });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate();

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(invalidateSpy).not.toHaveBeenCalled();
  });
});
