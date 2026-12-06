import type { ReactNode } from "react";
import PageShell from "@/components/layout/PageShell";
import { cn } from "@/lib/utils";

interface AuthPageLayoutProps {
  children: ReactNode;
  // Colonne latérale optionnelle : sans elle, le contenu est centré seul.
  aside?: ReactNode;
  className?: string;
}

export default function AuthPageLayout({
  children,
  aside,
  className,
}: AuthPageLayoutProps) {
  if (!aside) {
    return (
      <PageShell>
        <div className={cn("max-w-2xl mx-auto", className)}>{children}</div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className={cn("max-w-6xl mx-auto", className)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">{children}</div>
          <div className="lg:col-span-1">{aside}</div>
        </div>
      </div>
    </PageShell>
  );
}
