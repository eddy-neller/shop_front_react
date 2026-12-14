import { Handshake, MessageSquare, PenLine } from "lucide-react";
import type { NavItem } from "@/components/layout/navItems";
import {
  MODULE_CARDS,
  SHOP_CARD,
  selectHomeCards,
} from "@/components/home/homeCards";

describe("selectHomeCards", () => {
  it("should only return the shop card when no module is migrated", () => {
    expect(selectHomeCards([])).toEqual([SHOP_CARD]);
  });

  it("should list the migrated modules in the home page order, then the shop", () => {
    const modules: NavItem[] = [
      { to: "/partner", labelKey: "partners", icon: Handshake },
      { to: "/guestbook", labelKey: "guestbook", icon: PenLine },
    ];

    expect(selectHomeCards(modules).map((card) => card.id)).toEqual([
      "guestbook",
      "partners",
      "shop",
    ]);
  });

  it("should ignore the modules that have no home card", () => {
    const modules: NavItem[] = [
      { to: "/forum", labelKey: "forum", icon: MessageSquare },
    ];

    expect(selectHomeCards(modules)).toEqual([SHOP_CARD]);
  });

  it("should give every module card a distinct id and path", () => {
    expect(new Set(MODULE_CARDS.map((card) => card.id)).size).toBe(
      MODULE_CARDS.length
    );
    expect(new Set(MODULE_CARDS.map((card) => card.to)).size).toBe(
      MODULE_CARDS.length
    );
  });
});
