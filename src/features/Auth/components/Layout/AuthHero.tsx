import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AuthHeroProps {
  icon: ReactNode;
  // Couleur de fond de la pastille (ex. "bg-blue-600").
  iconClassName: string;
  title: ReactNode;
  // Description sous le titre ; peut contenir du balisage (<strong>…).
  children: ReactNode;
}

export default function AuthHero({
  icon,
  iconClassName,
  title,
  children,
}: AuthHeroProps) {
  return (
    <div className="flex items-center mb-6">
      <div
        className={cn(
          "rounded-full inline-flex items-center justify-center mr-3 w-10 h-10 text-white [&_svg]:h-5 [&_svg]:w-5",
          iconClassName
        )}
      >
        {icon}
      </div>
      <div>
        <h1 className="text-2xl font-bold mb-1">{title}</h1>
        <p className="text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}
