import "@/lib/utils/tests/mocks/mockRouterHelper";
import { setLocation } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Eye, MessageSquare } from "lucide-react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import type { NavItem } from "@/components/layout/navItems";
import MobileNav from "@/components/layout/MobileNav";

const items: NavItem[] = [{ to: "/about", labelKey: "about", icon: Eye }];
const modules: NavItem[] = [
  { to: "/forum", labelKey: "forum", icon: MessageSquare },
];

describe("MobileNav", () => {
  const setup = (overrides?: { modules?: NavItem[] }) =>
    renderComponentQuery(
      <MobileNav items={items} modules={overrides?.modules ?? modules} />
    );

  const openMenu = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole("button", { name: /open the menu/i }));
    return screen.findByRole("dialog", { name: "Menu" });
  };

  beforeEach(() => setLocation({ pathname: "/" }));

  it("should keep the menu closed until the trigger is clicked", () => {
    setup();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should list the main links, then the modules under their heading", async () => {
    const user = userEvent.setup();
    setup();

    const menu = await openMenu(user);

    expect(within(menu).getByText("Modules")).toBeInTheDocument();
    expect(
      within(menu)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"))
    ).toEqual(["/about", "/forum"]);
  });

  it("should hide the modules heading when there is no module", async () => {
    const user = userEvent.setup();
    setup({ modules: [] });

    const menu = await openMenu(user);

    expect(within(menu).queryByText("Modules")).not.toBeInTheDocument();
  });

  it("should mark the current page link", async () => {
    const user = userEvent.setup();
    setLocation({ pathname: "/about" });
    setup();

    const menu = await openMenu(user);

    expect(within(menu).getByRole("link", { name: /about/i })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("should close the menu when a link is clicked", async () => {
    const user = userEvent.setup();
    setup();

    const menu = await openMenu(user);
    await user.click(within(menu).getByRole("link", { name: /about/i }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
