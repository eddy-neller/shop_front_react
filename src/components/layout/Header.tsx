import { Suspense } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import AuthNav from "@/features/Auth/components/AuthNav";
import UserNav from "@/features/User/components/UserNav";
import CartBadge from "@/features/Shop/components/Cart/CartBadge";
import ContactNavLink from "@/features/Contact/components/ContactNavLink";
import MailboxNavLink from "@/features/Mailbox/components/MailboxNavLink";
import ModulesMenu from "@/components/layout/ModulesMenu";
import MobileNav from "@/components/layout/MobileNav";
import ThemeToggle from "@/components/layout/ThemeToggle";
import {
  isPathActive,
  LEADING_NAV_ITEMS,
  MODULE_NAV_ITEMS,
  NAV_ITEM_CLASS,
  TRAILING_NAV_ITEMS,
  type NavItem,
} from "@/components/layout/navItems";
import { cn } from "@/lib/utils";
import logo from "@/assets/images/logo/logo-en-develop.png";
import usFlag from "@/assets/flags/us.svg";
import frFlag from "@/assets/flags/fr.svg";

const BRAND = "E.N Develop";

export default function Header() {
  const { pathname } = useLocation();
  const isAuthenticated = useIsAuthenticated();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation("navbar");

  const locales = [
    {
      code: "en",
      imgSrc: usFlag,
      alt: t("switchToEnglish"),
    },
    {
      code: "fr",
      imgSrc: frFlag,
      alt: t("switchToFrench"),
    },
  ] as const;

  const currentLanguage = i18n.resolvedLanguage ?? i18n.language;

  const handleChangeLang = async (code: string) => {
    if (currentLanguage.startsWith(code)) {
      return;
    }

    await i18n.changeLanguage(code);
    await queryClient.invalidateQueries();
    await queryClient.refetchQueries({ type: "active" });
  };

  const renderLink = (item: NavItem) => {
    const active = isPathActive(pathname, item.to);

    return (
      <NavLink
        key={item.to}
        to={item.to}
        data-active={active}
        aria-current={active ? "page" : undefined}
        className={NAV_ITEM_CLASS}
      >
        <item.icon className="h-4 w-4" aria-hidden="true" />
        {t(item.labelKey)}
      </NavLink>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-linear-to-b from-[rgba(8,9,11,0.98)] to-[rgba(8,9,11,0.94)] text-slate-200 backdrop-blur-md backdrop-saturate-150">
      <nav
        aria-label={t("mainNavigation")}
        className="container mx-auto flex h-16 items-center gap-1 px-4"
      >
        <MobileNav
          items={[...LEADING_NAV_ITEMS, ...TRAILING_NAV_ITEMS]}
          modules={MODULE_NAV_ITEMS}
        />
        <Link
          to="/"
          className="mr-4 flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <img src={logo} alt={BRAND} className="h-10 w-auto" />
          <span
            aria-hidden="true"
            className="hidden text-xl font-semibold tracking-tight text-white sm:inline"
          >
            {BRAND}
          </span>
        </Link>

        {/* `xl` : la barre complète demande environ 1100 px en français */}
        <div className="hidden items-center gap-1 xl:flex">
          {LEADING_NAV_ITEMS.map(renderLink)}
          {MODULE_NAV_ITEMS.length > 0 && (
            <ModulesMenu items={MODULE_NAV_ITEMS} />
          )}
          {TRAILING_NAV_ITEMS.map(renderLink)}
        </div>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          {/* À la connexion, ces liens arrivent hors navigation et leurs
              traductions ne sont pas encore chargées : sans cette limite, tout
              le site attendrait avec eux. */}
          <Suspense fallback={null}>
            {isAuthenticated && <CartBadge />}
            {isAuthenticated && <MailboxNavLink />}
            {isAuthenticated && <ContactNavLink />}
            {isAuthenticated ? <UserNav /> : <AuthNav />}
          </Suspense>
          <div
            role="group"
            className="ml-2 flex items-center gap-2"
            aria-label={t("languageSwitcher")}
          >
            {locales.map((locale) => {
              const isActive = currentLanguage.startsWith(locale.code);

              return (
                <button
                  key={locale.code}
                  type="button"
                  onClick={() => void handleChangeLang(locale.code)}
                  aria-label={locale.alt}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-300",
                    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                    isActive
                      ? "border-primary ring-2 ring-primary/40"
                      : "border-white/15 hover:border-white/40"
                  )}
                >
                  <img
                    src={locale.imgSrc}
                    alt=""
                    className="h-5 w-5 rounded-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}
