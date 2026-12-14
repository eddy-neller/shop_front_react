import { screen, within } from "@testing-library/react";
import i18n from "@/i18n";
import { renderPage } from "@/lib/utils/tests/renderPage";

describe("MainLayout", () => {
  const findBreadcrumb = async () =>
    screen.findByRole("navigation", { name: /breadcrumb/i });

  it("should start the breadcrumb with a link to the home page", async () => {
    renderPage("/about");

    const breadcrumb = await findBreadcrumb();
    expect(
      await within(breadcrumb).findByRole("link", { name: "Home" })
    ).toHaveAttribute("href", "/");
  });

  it("should translate the breadcrumb home link", async () => {
    await i18n.changeLanguage("fr");
    renderPage("/about");

    const breadcrumb = await findBreadcrumb();
    expect(
      await within(breadcrumb).findByRole("link", { name: "Accueil" })
    ).toHaveAttribute("href", "/");
  });

  it("should render the hero instead of the breadcrumb on the home page", async () => {
    renderPage("/");

    expect(
      await screen.findByRole("heading", { level: 1, name: "E.N Develop" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument();
  });
});
