import { cn } from "@/lib/utils";

// Colonnes des grilles de pochettes, partagées avec leur squelette de
// chargement.
export const tileGridClassName = (compact: boolean) =>
  cn(
    "grid gap-4",
    compact
      ? "grid-cols-2 sm:grid-cols-4 lg:grid-cols-6"
      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
  );
