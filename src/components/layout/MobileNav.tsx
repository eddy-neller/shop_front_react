import { NavLink, useLocation } from "react-router";
import { Menu } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  isPathActive,
  NAV_ITEM_CLASS,
  type NavItem,
} from "@/components/layout/navItems";

interface MobileNavProps {
  readonly items: readonly NavItem[];
  readonly modules: readonly NavItem[];
}

interface MobileNavListProps {
  readonly items: readonly NavItem[];
  readonly pathname: string;
}

// Chaque lien ferme le panneau : la page change derrière lui.
function MobileNavList({ items, pathname }: MobileNavListProps) {
  const { t } = useTranslation("navbar");

  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => {
        const active = isPathActive(pathname, item.to);

        return (
          <li key={item.to}>
            <SheetClose asChild>
              <NavLink
                to={item.to}
                data-active={active}
                aria-current={active ? "page" : undefined}
                className={cn(NAV_ITEM_CLASS, "w-full justify-start")}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {t(item.labelKey)}
              </NavLink>
            </SheetClose>
          </li>
        );
      })}
    </ul>
  );
}

// Menu burger, sous `xl` (voir Header) : liens principaux, puis modules.
export default function MobileNav({ items, modules }: MobileNavProps) {
  const { t } = useTranslation("navbar");
  const { pathname } = useLocation();

  return (
    <Sheet>
      <SheetTrigger
        className={cn(NAV_ITEM_CLASS, "w-11 px-0 xl:hidden")}
        aria-label={t("openMenu")}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent
        side="left"
        aria-describedby={undefined}
        className="w-72 border-white/10 bg-[#1a1c20] text-slate-200"
      >
        <SheetHeader className="p-6 pb-2">
          <SheetTitle className="text-white">{t("menu")}</SheetTitle>
        </SheetHeader>
        <nav
          aria-label={t("mobileNavigation")}
          className="flex flex-col gap-6 px-6"
        >
          <MobileNavList items={items} pathname={pathname} />
          {modules.length > 0 && (
            <div>
              <p className="mb-2 px-3.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t("modules")}
              </p>
              <MobileNavList items={modules} pathname={pathname} />
            </div>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
