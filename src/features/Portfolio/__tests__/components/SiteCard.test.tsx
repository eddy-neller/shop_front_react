import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawSites from "@/features/Portfolio/__tests__/fixtures/sites.json";
import type { SiteSummary } from "@/features/Portfolio/types/site";
import SiteCard from "@/features/Portfolio/components/SiteCard";

const [site]: SiteSummary[] = rawSites;

describe("SiteCard", () => {
  it("should link the whole card to the site page, named after the site", () => {
    renderComponentQuery(<SiteCard site={site} />);

    const link = screen.getByRole("link", { name: site.title });
    expect(link).toHaveAttribute("href", `/portfolio/${site.id}`);
    expect(
      screen.getByRole("heading", { level: 2, name: site.title })
    ).toBeInTheDocument();
  });

  it("should not repeat the title in the screenshot alternative text", () => {
    const { container } = renderComponentQuery(<SiteCard site={site} />);

    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });
});
