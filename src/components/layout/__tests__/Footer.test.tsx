import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { MODULE_NAV_ITEMS } from "@/components/layout/navItems";
import Footer from "@/components/layout/Footer";

describe("Footer", () => {
  const setup = () => renderComponentQuery(<Footer />);

  it("should present E.N Develop as Eddy NELLER's training project", async () => {
    setup();

    expect(
      await screen.findByRole("link", { name: "E.N Develop" })
    ).toHaveAttribute("href", "/");
    expect(
      screen.getByText("Eddy NELLER's training project")
    ).toBeInTheDocument();
  });

  it("should date the copyright from 2006 to the current year", async () => {
    setup();

    const year = new Date().getFullYear();
    expect(
      await screen.findByText(
        (_, element) =>
          element?.tagName === "P" &&
          element.textContent ===
            `© 2006 - ${year} E.N Develop. All rights reserved.`
      )
    ).toBeInTheDocument();
  });

  it("should link to the main pages", async () => {
    setup();

    const nav = await screen.findByRole("navigation", { name: "Navigation" });
    const links = within(nav).getAllByRole("link");
    expect(
      links.map((link) => [link.textContent, link.getAttribute("href")])
    ).toEqual([
      ["Home", "/"],
      ["About", "/about"],
      ["Shop", "/products"],
      ["Contact", "/contact"],
    ]);
  });

  it("should link to every community module", async () => {
    setup();

    const nav = await screen.findByRole("navigation", { name: "Modules" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      MODULE_NAV_ITEMS.map((item) => item.to)
    );
  });

  it("should open an email to the site's address", async () => {
    setup();

    expect(
      await screen.findByRole("link", { name: "contact@en-develop.fr" })
    ).toHaveAttribute("href", "mailto:contact@en-develop.fr");
  });

  it("should scroll back to the top of the page", async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, "scrollTo");
    setup();

    await user.click(
      await screen.findByRole("button", { name: "Back to top" })
    );

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
