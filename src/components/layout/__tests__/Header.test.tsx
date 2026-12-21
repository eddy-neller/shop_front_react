import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockAuthHelper";
import { setLocation } from "@/lib/utils/tests/mocks/mockRouterHelper";
import i18n from "@/i18n";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import Header from "@/components/layout/Header";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { Mock } from "vitest";

const mockUseIsAuthenticated = useIsAuthenticated as Mock;

describe("Header", () => {
  const setup = () => {
    mockUseIsAuthenticated.mockReturnValue(false);

    return renderComponentQuery(<Header />);
  };

  beforeEach(() => setLocation({ pathname: "/" }));

  it("should render the brand logo as a link to the home page", () => {
    setup();

    expect(screen.getByRole("link", { name: "E.N Develop" })).toHaveAttribute(
      "href",
      "/"
    );
  });

  it("should place the modules menu between About and Shop", () => {
    setup();

    const nav = screen.getByRole("navigation", { name: /main navigation/i });
    const sections = ["About", "Modules", "Shop", "Contact"];
    // Liens et déclencheur de menu, dans l'ordre du document.
    const labels = Array.from(nav.querySelectorAll("a, button"))
      .map((element) => element.textContent?.trim() ?? "")
      .filter((label) => sections.includes(label));

    expect(labels).toEqual(sections);
  });

  it("should mark the link of the current section as the current page", () => {
    setLocation({ pathname: "/products/2" });
    setup();

    const nav = screen.getByRole("navigation", { name: /main navigation/i });
    const shop = within(nav).getByRole("link", { name: /shop/i });

    expect(shop).toHaveAttribute("aria-current", "page");
    expect(shop).toHaveAttribute("data-active", "true");
    expect(
      within(nav).getByRole("link", { name: /about/i })
    ).not.toHaveAttribute("aria-current");
  });

  it("should list the migrated modules in the modules menu", async () => {
    const user = userEvent.setup();
    setup();

    screen.getByRole("button", { name: /modules/i }).focus();
    await user.keyboard("{Enter}");

    expect(
      await screen.findByRole("menuitem", { name: "Guestbook" })
    ).toHaveAttribute("href", "/guestbook");
  });

  it("should open the mobile menu with the main links", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /open the menu/i }));

    const menu = await screen.findByRole("dialog", { name: "Menu" });
    expect(
      within(menu)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"))
    ).toEqual([
      "/about",
      "/products",
      "/contact",
      "/guestbook",
      "/portfolio",
      "/gallery",
      "/jukebox",
      "/survey",
      "/partner",
      "/news",
      "/forum",
    ]);
  });

  it("should place the theme toggle before the sign in menu", () => {
    setup();

    const toggle = screen.getByRole("button", { name: /switch to dark mode/i });
    const signIn = screen.getByRole("button", { name: /sign in \/ sign up/i });

    expect(
      toggle.compareDocumentPosition(signIn) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("does not change language when selecting the current language", async () => {
    const user = userEvent.setup();
    const { queryClient } = setup();
    const changeLanguageSpy = vi.spyOn(i18n, "changeLanguage");
    const invalidateQueriesSpy = vi.spyOn(queryClient, "invalidateQueries");
    const refetchQueriesSpy = vi.spyOn(queryClient, "refetchQueries");

    await user.click(
      await screen.findByRole("button", { name: /switch to english/i })
    );

    expect(changeLanguageSpy).not.toHaveBeenCalled();
    expect(invalidateQueriesSpy).not.toHaveBeenCalled();
    expect(refetchQueriesSpy).not.toHaveBeenCalled();
  });

  it("changes language and refreshes active queries", async () => {
    const user = userEvent.setup();
    const { queryClient } = setup();
    const changeLanguageSpy = vi.spyOn(i18n, "changeLanguage");
    const invalidateQueriesSpy = vi.spyOn(queryClient, "invalidateQueries");
    const refetchQueriesSpy = vi.spyOn(queryClient, "refetchQueries");

    await user.click(
      await screen.findByRole("button", { name: /switch to french/i })
    );

    await waitFor(() => {
      expect(changeLanguageSpy).toHaveBeenCalledWith("fr");
      expect(invalidateQueriesSpy).toHaveBeenCalledTimes(1);
      expect(refetchQueriesSpy).toHaveBeenCalledWith({ type: "active" });
    });
  });
});
