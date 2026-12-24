import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type Mock } from "vitest";
import i18n from "@/i18n";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawSite from "@/features/Portfolio/__tests__/fixtures/site.json";
import type { Site } from "@/features/Portfolio/types/site";

vi.mock("@/features/Portfolio/lib/api/sites", () => ({
  incrementSiteClick: vi.fn(),
}));

import { incrementSiteClick } from "@/features/Portfolio/lib/api/sites";
import SiteDetailCard from "@/features/Portfolio/components/SiteDetailCard";

const mockIncrementSiteClick = incrementSiteClick as Mock;
const site: Site = rawSite;

describe("SiteDetailCard", () => {
  const setup = () => renderComponentQuery(<SiteDetailCard site={site} />);

  it("should present the site", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 1, name: site.title })
    ).toBeInTheDocument();
    expect(screen.getByText("Made in March 2011")).toBeInTheDocument();
    expect(screen.getByText("22,728 visits")).toBeInTheDocument();
    expect(screen.getByText(site.role)).toBeInTheDocument();
    expect(screen.getByText(site.technologie)).toBeInTheDocument();
    expect(screen.getByText(site.description)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: site.title })).toBeInTheDocument();
  });

  it("should show the whole screenshot, neither cropped nor enlarged", () => {
    setup();

    const screenshot = screen.getByRole("img", { name: site.title });
    expect(screenshot).toHaveClass("max-w-full", "h-auto");
    expect(screenshot).not.toHaveClass("object-cover");
    expect(screenshot).not.toHaveClass("w-full");
  });

  it("should format the date and the visits in French", async () => {
    await i18n.changeLanguage("fr");
    setup();

    expect(await screen.findByText("Réalisé en mars 2011")).toBeInTheDocument();
    expect(screen.getByText(/^22\s728 visites$/)).toBeInTheDocument();
  });

  it("should open the website in a new tab", () => {
    setup();

    const link = screen.getByRole("link", { name: /visit the website/i });
    expect(link).toHaveAttribute("href", site.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("should count a click on the website link", async () => {
    const user = userEvent.setup();
    mockIncrementSiteClick.mockResolvedValueOnce(undefined);
    // jsdom ne navigue pas : on bloque l'ouverture du lien, pas le handler React.
    const blockNavigation = (event: MouseEvent) => event.preventDefault();
    window.addEventListener("click", blockNavigation, { capture: true });
    setup();

    await user.click(screen.getByRole("link", { name: /visit the website/i }));

    await waitFor(() => {
      expect(mockIncrementSiteClick).toHaveBeenCalledWith(site.id);
    });
    window.removeEventListener("click", blockNavigation, { capture: true });
  });
});
