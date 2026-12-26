import { useSyncExternalStore } from "react";
import { getNow, subscribe } from "@/lib/time/clockStore";

/** Minute en cours ; le composant se met à jour à chaque nouvelle minute. */
export const useNow = (): number => useSyncExternalStore(subscribe, getNow);
