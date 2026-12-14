import { screen, waitFor, within } from "@testing-library/react";
import { type Mock } from "vitest";
import { renderPage } from "@/lib/utils/tests/renderPage";
import rawSites from "@/features/Portfolio/__tests__/fixtures/sites.json";
import type { SiteSummary } from "@/features/Portfolio/types/site";

vi.mock("@/features/Portfolio/lib/api/sites", () => ({
  getSites: vi.fn(),
  getSite: vi.fn(),
  incrementSiteClick: vi.fn(),
}));

import { getSites } from "@/features/Portfolio/lib/api/sites";

const mockGetSites = getSites as Mock;
const sites: SiteSummary[] = rawSites;

describe("PortfolioHomePage", () => {
  const setup = () => renderPage("/portfolio");

  beforeEach(() => {
    mockGetSites.mockResolvedValue({
      items: sites,
      totalItems: 20,
      totalPages: 2,
    });
  });

  it("should set the page title", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - Portfolio");
    });
  });

  it("should render the header and the breadcrumb", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Portfolio" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/here is the list of websites/i)
    ).toBeInTheDocument();

    const breadcrumb = screen.getByRole("navigation", { name: /breadcrumb/i });
    expect(within(breadcrumb).getByText("Portfolio")).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("should list the most recent websites first", async () => {
    setup();

    const list = await screen.findByRole("list", {
      name: "Portfolio websites",
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(sites.length);
    expect(mockGetSites).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, order: { date: "desc" } })
    );
  });
});
