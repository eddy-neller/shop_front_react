import { cn } from "@/lib/utils";

// Colonnes des grilles de tuiles, partagées avec leur squelette de chargement.
export const tileGridClassName = (compact: boolean) =>
  cn(
    "grid gap-4",
    compact
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
  );
