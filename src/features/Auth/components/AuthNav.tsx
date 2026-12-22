import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { User, UserPlus, LogIn } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { NAV_ITEM_CLASS } from "@/components/layout/navItems";
import { useTranslation } from "react-i18next";

const CLOSE_DELAY = 150;
const AUTH_PATHS = ["/login", "/register", "/forgot-password"];

export default function AuthNav() {
  const location = useLocation();
  const { t } = useTranslation("auth");
  const [open, setOpen] = useState(false);
  // Changement de page : fermeture ajustée pendant le rendu, pas dans un effet
  // (qui afficherait d'abord le panneau ouvert sur la nouvelle page).
  const [pathname, setPathname] = useState(location.pathname);
  if (pathname !== location.pathname) {
    setPathname(location.pathname);
    setOpen(false);
  }
  const closeTimerRef = useRef<number | null>(null);

  const isAuthActive = AUTH_PATHS.some((p) => location.pathname.startsWith(p));

  const openAuth = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(true);
  };

  const scheduleCloseAuth = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      closeTimerRef.current = null;
    }, CLOSE_DELAY);
  };

  const closeAuthNow = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(false);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      onMouseEnter={openAuth}
      onMouseLeave={scheduleCloseAuth}
      className="relative"
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={NAV_ITEM_CLASS}
            data-active={isAuthActive}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="authPanel"
            // Sous `md`, le libellé est masqué : il ne reste que l'icône.
            aria-label={t("nav.signInUp")}
            onClick={(e) => e.preventDefault()}
          >
            <User className="h-5 w-5" aria-hidden="true" />
            <span className="hidden md:inline">{t("nav.signInUp")}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          id="authPanel"
          className="w-80 p-0"
          align="end"
          sideOffset={8}
          role="dialog"
          aria-label={t("nav.authPanelAria")}
          onMouseEnter={openAuth}
          onMouseLeave={scheduleCloseAuth}
        >
          <div className="p-4">
            <div className="mb-4">
              <h6 className="mb-1 font-semibold text-foreground">
                {t("nav.welcome")}
              </h6>
              <div className="text-sm text-muted-foreground">
                {t("nav.chooseOption")}
              </div>
            </div>

            <div className="space-y-2">
              <Button
                asChild
                variant="default"
                size="lg"
                className="w-full rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-100"
              >
                <Link to="/login" onClick={closeAuthNow}>
                  <LogIn className="mr-2 h-4 w-4" />
                  {t("nav.signIn")}
                </Link>
              </Button>

              <div>
                <Button
                  asChild
                  variant="default"
                  size="lg"
                  className="w-full rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Link to="/register" onClick={closeAuthNow}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    {t("nav.createAccount")}
                  </Link>
                </Button>
              </div>
            </div>

            <div className="text-center mt-3">
              <Link
                to="/forgot-password"
                className="text-sm text-muted-foreground hover:text-blue-600 underline-offset-4 hover:underline transition-colors"
                onClick={closeAuthNow}
              >
                {t("nav.forgotPassword")}
              </Link>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
