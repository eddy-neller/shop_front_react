import { useId } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowUp, House, Mail } from "lucide-react";
import {
  LEADING_NAV_ITEMS,
  MODULE_NAV_ITEMS,
  TRAILING_NAV_ITEMS,
  type NavItem,
} from "@/components/layout/navItems";
import { cn } from "@/lib/utils";
import logo from "@/assets/images/logo/logo-en-develop.png";

const SITE_NAV_ITEMS: readonly NavItem[] = [
  { to: "/", labelKey: "home", icon: House },
  ...LEADING_NAV_ITEMS,
  ...TRAILING_NAV_ITEMS,
];

const FOCUS_CLASS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

interface FooterNavProps {
  title: string;
  items: readonly NavItem[];
  className?: string;
  listClassName?: string;
}

const FooterNav = ({
  title,
  items,
  className,
  listClassName,
}: FooterNavProps) => {
  const { t } = useTranslation("navbar");
  const titleId = useId();

  return (
    <nav aria-labelledby={titleId} className={className}>
      {/* Pas un titre : il s'ajouterait au plan de chaque page */}
      <p id={titleId} className="mb-3 text-sm font-semibold text-white">
        {title}
      </p>
      <ul className={cn("grid gap-x-6", listClassName)}>
        {items.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className={cn(
                "group inline-flex items-center gap-2.5 rounded-md py-1.5 text-slate-400 transition-colors hover:text-white",
                FOCUS_CLASS
              )}
            >
              <item.icon
                className="size-4 text-slate-500 transition-colors group-hover:text-cyan-300"
                aria-hidden="true"
              />
              {t(item.labelKey)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default function Footer() {
  const { t } = useTranslation("common");
  const brand = t("footer.brand");
  const email = t("footer.email");

  return (
    <footer className="relative isolate overflow-hidden bg-[rgb(8,9,11)] text-slate-400">
      {/* Décor repris du Hero : filet lumineux et halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-cyan-300/60 to-transparent" />
        <div className="absolute -bottom-64 left-1/2 h-96 w-[56rem] -translate-x-1/2 rounded-full bg-blue-600/25 blur-3xl" />
      </div>

      <div className="container mx-auto px-4 pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[2fr_1fr_2fr] lg:gap-x-12">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link
              to="/"
              className={cn(
                "inline-flex items-center gap-3 rounded-xl",
                FOCUS_CLASS
              )}
            >
              <img src={logo} alt="" className="h-11 w-auto" />
              <span className="text-xl font-semibold tracking-tight text-white">
                {brand}
              </span>
            </Link>
            <p className="mt-4 max-w-sm">{t("footer.description")}</p>
            <a
              href={`mailto:${email}`}
              className={cn(
                "mt-6 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:bg-white/10 hover:text-white",
                FOCUS_CLASS
              )}
            >
              <Mail className="size-4 text-cyan-300" aria-hidden="true" />
              {email}
            </a>
          </div>

          <FooterNav title={t("footer.navigation")} items={SITE_NAV_ITEMS} />
          <FooterNav
            title={t("footer.modules")}
            items={MODULE_NAV_ITEMS}
            className="md:col-span-3 lg:col-span-1"
            listClassName="md:grid-cols-2"
          />
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-sm">
          <p>
            &copy; 2006 - {new Date().getFullYear()}{" "}
            {t("footer.copyrightBrand")} {t("footer.rights")}
          </p>
          {/* Le défilement doux vient de `scroll-behavior` (index.css) */}
          <button
            type="button"
            onClick={() => window.scrollTo(0, 0)}
            className={cn(
              "group inline-flex items-center gap-2 rounded-md py-1.5 transition-colors hover:text-white",
              FOCUS_CLASS
            )}
          >
            {t("footer.backToTop")}
            <ArrowUp
              className="size-4 transition-transform motion-safe:group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Signature : le nom du site en très grand, coupé par le bas de page */}
      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.22em] mt-6 select-none whitespace-nowrap bg-linear-to-b from-white/15 to-white/0 bg-clip-text text-center text-[min(13vw,14rem)] font-bold leading-none tracking-tighter text-transparent"
      >
        {brand}
      </p>
    </footer>
  );
}
