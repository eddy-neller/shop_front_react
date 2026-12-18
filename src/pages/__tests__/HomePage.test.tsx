import { screen, waitFor, within } from "@testing-library/react";
import { renderPage } from "@/lib/utils/tests/renderPage";

describe("HomePage", () => {
  const setup = () => renderPage("/");

  it("should set the page title", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop");
    });
  });

  it("should render the presentation hero with a link to the about page", async () => {
    setup();

    const title = await screen.findByRole("heading", {
      level: 1,
      name: "E.N Develop",
    });
    // Le pied de page reprend aussi le sous-titre : on cherche dans le bandeau.
    const heroSection = title.closest("section");
    if (!heroSection) throw new Error("The hero section is missing");
    const hero = within(heroSection);

    expect(
      hero.getByText("Eddy NELLER's training project")
    ).toBeInTheDocument();
    expect(hero.getByText("API Platform").tagName).toBe("MARK");
    expect(hero.getByRole("link", { name: /learn more/i })).toHaveAttribute(
      "href",
      "/about"
    );
  });

  it("should present the shop with a link to the catalog", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 2, name: "Shop" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /visit the shop/i })
    ).toHaveAttribute("href", "/products");
  });

  it("should present the guestbook with a link to its messages", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 2, name: "Guestbook" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /see all signatures/i })
    ).toHaveAttribute("href", "/guestbook");
  });

  it("should present the portfolio with a link to its websites", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 2, name: "Portfolio" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /see all sites/i })
    ).toHaveAttribute("href", "/portfolio");
  });

  it("should present the partners with a link to their websites", async () => {
    setup();
    expect(
      await screen.findByRole("heading", { level: 2, name: "Partners" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /see all partners/i })
    ).toHaveAttribute("href", "/partner");
  });
});
