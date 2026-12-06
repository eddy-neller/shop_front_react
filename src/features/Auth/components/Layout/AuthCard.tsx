import type { CSSProperties, ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Constante de module : un objet `style` recréé à chaque rendu n'apporte rien.
const GRADIENT_STYLE: CSSProperties = {
  background: "linear-gradient(180deg, rgba(37, 99, 235, 0.08) 0%, #fff 100%)",
};

interface AuthCardProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export default function AuthCard({
  children,
  className,
  contentClassName,
}: AuthCardProps) {
  return (
    <Card
      className={cn("shadow-lg border border-blue-100", className)}
      style={GRADIENT_STYLE}
    >
      <CardContent className={cn("p-6", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
