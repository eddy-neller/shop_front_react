import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PlayerModeButtonProps {
  // Nom du bouton ; il dit l'état quand le mode en a plusieurs.
  readonly label: string;
  readonly active: boolean;
  readonly icon: ReactNode;
  onClick: () => void;
  readonly className?: string;
}

// Interrupteur d'un mode de lecture (aléatoire, répétition) : allumé, l'icône
// prend la couleur primaire et un point la souligne.
export default function PlayerModeButton({
  label,
  active,
  icon,
  onClick,
  className,
}: PlayerModeButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "relative rounded-full",
        active &&
          "text-primary after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current hover:text-primary",
        className
      )}
    >
      {icon}
    </Button>
  );
}
