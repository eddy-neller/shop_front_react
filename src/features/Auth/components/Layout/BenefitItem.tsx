import type { ReactNode } from "react";

interface BenefitItemProps {
  // Icône lucide ; sa taille est fixée ici, sa couleur par l'appelant.
  icon: ReactNode;
  title: ReactNode;
  children: ReactNode;
}

export default function BenefitItem({
  icon,
  title,
  children,
}: BenefitItemProps) {
  return (
    <div className="flex gap-3 [&>svg]:mt-1 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:flex-shrink-0">
      {icon}
      <div>
        <div className="font-semibold mb-1">{title}</div>
        <div className="text-sm text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
