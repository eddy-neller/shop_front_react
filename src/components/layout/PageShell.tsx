import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  children: ReactNode;
  className?: string;
}

// Fond, marge verticale et conteneur centré communs aux pages ; le parent
// choisit le contenu. `className` ajuste ou remplace la marge (tailwind-merge).
export default function PageShell({ children, className }: PageShellProps) {
  return (
    <div className={cn("bg-page min-h-screen py-8", className)}>
      <div className="container mx-auto px-4">{children}</div>
    </div>
  );
}
