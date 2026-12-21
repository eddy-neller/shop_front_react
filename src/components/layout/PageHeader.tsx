import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  // Accroche sous le titre.
  children: ReactNode;
}

// En-tête centré des pages publiques : titre principal (h1) et accroche.
export default function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <div className="text-center mb-12">
      <h1 className="text-4xl font-bold text-foreground mb-4">{title}</h1>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
