import { useSyncExternalStore } from "react";
import { getTheme, subscribe } from "@/lib/theme/themeStore";

/** Thème affiché ; le composant se met à jour à chaque changement. */
export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
