import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Network } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  isPathActive,
  NAV_ITEM_CLASS,
  type NavItem,
} from "@/components/layout/navItems";

interface ModulesMenuProps {
  readonly items: readonly NavItem[];
}

// Menu déroulant des modules communautaires, sur la barre sombre (bureau).
export default function ModulesMenu({ items }: ModulesMenuProps) {
  const { t } = useTranslation("navbar");
  const { pathname } = useLocation();

  const isActive = items.some((item) => isPathActive(pathname, item.to));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={NAV_ITEM_CLASS} data-active={isActive}>
        <Network className="h-4 w-4" aria-hidden="true" />
        {t("modules")}
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={8}
        className="min-w-56 rounded-2xl border-white/10 bg-[#1a1c20]/[.98] p-2 text-slate-200 shadow-[0_16px_40px_rgba(0,0,0,0.28)]"
      >
        {items.map((item) => {
          const active = isPathActive(pathname, item.to);

          return (
            <DropdownMenuItem
              key={item.to}
              asChild
              data-active={active}
              className="min-h-11 cursor-pointer gap-2.5 rounded-xl px-3.5 text-[0.95rem] text-slate-200 focus:bg-white/15 focus:text-white data-[active=true]:bg-white/20 data-[active=true]:text-white"
            >
              <NavLink to={item.to} aria-current={active ? "page" : undefined}>
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {t(item.labelKey)}
              </NavLink>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
