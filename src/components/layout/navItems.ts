import type { LucideIcon } from "lucide-react";
import {
  ChartPie,
  Eye,
  Globe,
  Handshake,
  Images,
  Mail,
  MessagesSquare,
  Music,
  Newspaper,
  PenLine,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItem {
  to: string;
  // Clé du namespace `navbar`.
  labelKey: string;
  icon: LucideIcon;
}

// Liens principaux, de part et d'autre du menu « Modules ».
export const LEADING_NAV_ITEMS: readonly NavItem[] = [
  { to: "/about", labelKey: "about", icon: Eye },
];

export const TRAILING_NAV_ITEMS: readonly NavItem[] = [
  { to: "/products", labelKey: "products", icon: ShoppingBag },
  { to: "/contact", labelKey: "contact", icon: Mail },
];

// Modules communautaires d'en_develop, ajoutés au fil de leur migration
// (docs/migration-community.md). Le menu reste masqué tant que la liste est vide.
export const MODULE_NAV_ITEMS: readonly NavItem[] = [
  { to: "/guestbook", labelKey: "guestbook", icon: PenLine },
  { to: "/portfolio", labelKey: "portfolio", icon: Globe },
  { to: "/gallery", labelKey: "gallery", icon: Images },
  { to: "/jukebox", labelKey: "jukebox", icon: Music },
  { to: "/survey", labelKey: "survey", icon: ChartPie },
  { to: "/partner", labelKey: "partners", icon: Handshake },
  { to: "/news", labelKey: "news", icon: Newspaper },
  { to: "/forum", labelKey: "forum", icon: MessagesSquare },
];

// Actif sur la page elle-même et ses sous-pages (/products/2).
export const isPathActive = (pathname: string, to: string) =>
  pathname === to || pathname.startsWith(`${to}/`);

// Élément de premier niveau de la barre sombre : lien ou déclencheur de menu.
// L'état actif passe par `data-active`, l'ouverture d'un menu par `aria-expanded`.
export const NAV_ITEM_CLASS = cn(
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-[0.95rem] font-medium leading-none text-slate-200 transition-colors",
  "hover:bg-white/15 hover:text-white",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
  "aria-expanded:bg-white/15 aria-expanded:text-white",
  "data-[active=true]:bg-white/20 data-[active=true]:text-white"
);
