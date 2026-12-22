import { Shuffle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ShuffleButtonProps {
  readonly active: boolean;
  onToggle: () => void;
  readonly className?: string;
}

// Interrupteur de la lecture aléatoire : allumé, l'icône prend la couleur
// primaire et un point la souligne.
export default function ShuffleButton({
  active,
  onToggle,
  className,
}: ShuffleButtonProps) {
  const { t } = useTranslation("jukebox");

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onToggle}
      aria-label={t("player.shuffle")}
      aria-pressed={active}
      className={cn(
        "relative rounded-full",
        active &&
          "text-primary after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current hover:text-primary",
        className
      )}
    >
      <Shuffle aria-hidden="true" />
    </Button>
  );
}
