import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  children: ReactNode;
  className?: string;
}

// Fond et conteneur centré communs aux pages ; le parent choisit le contenu.
export default function PageShell({ children, className }: PageShellProps) {
  return (
    <div className={cn("bg-gray-50 min-h-screen", className)}>
      <div className="container mx-auto px-4">{children}</div>
    </div>
  );
}
