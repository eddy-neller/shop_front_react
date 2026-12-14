import "@/lib/utils/tests/mocks/mockRouterHelper";
import { setLocation } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MessageSquare, PenLine } from "lucide-react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import type { NavItem } from "@/components/layout/navItems";
import ModulesMenu from "@/components/layout/ModulesMenu";

const items: NavItem[] = [
  { to: "/guestbook", labelKey: "guestbook", icon: PenLine },
  { to: "/forum", labelKey: "forum", icon: MessageSquare },
];

describe("ModulesMenu", () => {
  const setup = () => renderComponentQuery(<ModulesMenu items={items} />);

  beforeEach(() => setLocation({ pathname: "/" }));

  it("should render an inactive trigger outside the modules", () => {
    setup();

    expect(screen.getByRole("button", { name: /modules/i })).toHaveAttribute(
      "data-active",
      "false"
    );
  });

  it("should mark the trigger active on a module sub-page", () => {
    setLocation({ pathname: "/forum/3" });
    setup();

    expect(screen.getByRole("button", { name: /modules/i })).toHaveAttribute(
      "data-active",
      "true"
    );
  });

  it("should list the module links when opened", async () => {
    const user = userEvent.setup();
    setLocation({ pathname: "/forum" });
    setup();

    screen.getByRole("button", { name: /modules/i }).focus();
    await user.keyboard("{Enter}");

    const forum = await screen.findByRole("menuitem", { name: "forum" });
    expect(forum).toHaveAttribute("href", "/forum");
    expect(forum).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("menuitem", { name: "Guestbook" })
    ).not.toHaveAttribute("aria-current");
  });
});
