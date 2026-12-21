import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAV_ITEM_CLASS } from "@/components/layout/navItems";
import { setTheme } from "@/lib/theme/themeStore";
import { useTheme } from "@/lib/theme/useTheme";
import { cn } from "@/lib/utils";

// Bascule jour/nuit : le premier clic remplace la préférence du système par
// un choix enregistré.
const ThemeToggle = () => {
  const theme = useTheme();
  const { t } = useTranslation("navbar");

  const isDark = theme === "dark";
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={t(isDark ? "switchToLightMode" : "switchToDarkMode")}
      className={cn(NAV_ITEM_CLASS, "w-11 px-0")}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
};

export default ThemeToggle;
