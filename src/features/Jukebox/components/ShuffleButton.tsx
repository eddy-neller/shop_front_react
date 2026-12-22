import { Shuffle } from "lucide-react";
import { useTranslation } from "react-i18next";
import PlayerModeButton from "@/features/Jukebox/components/PlayerModeButton";

interface ShuffleButtonProps {
  readonly active: boolean;
  onToggle: () => void;
  readonly className?: string;
}

// Interrupteur de la lecture aléatoire, dans la barre et dans l'en-tête de
// la playlist.
export default function ShuffleButton({
  active,
  onToggle,
  className,
}: ShuffleButtonProps) {
  const { t } = useTranslation("jukebox");

  return (
    <PlayerModeButton
      label={t("player.shuffle")}
      active={active}
      icon={<Shuffle aria-hidden="true" />}
      onClick={onToggle}
      className={className}
    />
  );
}
