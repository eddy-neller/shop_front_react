import { screen, waitFor, within } from "@testing-library/react";
import { type Mock } from "vitest";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawSite from "@/features/Portfolio/__tests__/fixtures/site.json";
import type { Site } from "@/features/Portfolio/types/site";

vi.mock("@/features/Portfolio/lib/api/sites", () => ({
  getSites: vi.fn(),
  getSite: vi.fn(),
  incrementSiteClick: vi.fn(),
}));

import { getSite } from "@/features/Portfolio/lib/api/sites";

const mockGetSite = getSite as Mock;
const site: Site = rawSite;

describe("SiteDetailPage", () => {
  const setup = () => renderPage(`/portfolio/${site.id}`);

  beforeEach(() => {
    mockGetSite.mockResolvedValue(site);
  });

  it("should load the site of the URL", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 1, name: site.title })
    ).toBeInTheDocument();
    expect(mockGetSite).toHaveBeenCalledWith(site.id);
  });

  it("should name the page after the site", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe(`E.N Develop - Portfolio - ${site.title}`);
      expect(
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute("content")
      ).toMatch(/^Depuis l'année 2000/);
    });
  });

  it("should end the breadcrumb with the site, after a link to the portfolio", async () => {
    setup();

    const breadcrumb = await screen.findByRole("navigation", {
      name: /breadcrumb/i,
    });
    expect(await within(breadcrumb).findByText(site.title)).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(
      within(breadcrumb).getByRole("link", { name: "Portfolio" })
    ).toHaveAttribute("href", "/portfolio");
  });

  it("should show an error card when the site cannot be loaded", async () => {
    mockGetSite.mockRejectedValue(makeAxiosError(404, "Not Found", {}));
    setup();

    expect(
      await screen.findByText("Error loading the website.")
    ).toBeInTheDocument();
  });
});
