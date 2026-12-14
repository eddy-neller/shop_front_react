import type { LucideIcon } from "lucide-react";
import { Globe, Handshake, PenLine, ShoppingBag } from "lucide-react";
import type { NavItem } from "@/components/layout/navItems";

export interface HomeCardItem {
  // Clé sous `cards.` du namespace `home` (title, description, cta).
  id: string;
  to: string;
  icon: LucideIcon;
}

export const SHOP_CARD: HomeCardItem = {
  id: "shop",
  to: "/products",
  icon: ShoppingBag,
};

// Cartes des modules d'en_develop, dans l'ordre de l'ancien accueil.
export const MODULE_CARDS: readonly HomeCardItem[] = [
  { id: "guestbook", to: "/guestbook", icon: PenLine },
  { id: "portfolio", to: "/portfolio", icon: Globe },
  { id: "partners", to: "/partner", icon: Handshake },
];

// La boutique, puis les seuls modules déjà migrés (présents dans le menu).
export const selectHomeCards = (
  modules: readonly NavItem[]
): HomeCardItem[] => [
  SHOP_CARD,
  ...MODULE_CARDS.filter((card) =>
    modules.some((module) => module.to === card.to)
  ),
];
