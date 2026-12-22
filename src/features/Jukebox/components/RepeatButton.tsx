import { Repeat, Repeat1 } from "lucide-react";
import { useTranslation } from "react-i18next";
import PlayerModeButton from "@/features/Jukebox/components/PlayerModeButton";
import type { RepeatMode } from "@/features/Jukebox/utils/playQueue";

interface RepeatButtonProps {
  readonly mode: RepeatMode;
  // Passe au mode suivant : aucune, la liste, le morceau.
  onCycle: () => void;
  readonly className?: string;
}

// Bouton de répétition : son nom dit le mode en cours, l'icône marque d'un
// « 1 » la répétition du morceau.
export default function RepeatButton({
  mode,
  onCycle,
  className,
}: RepeatButtonProps) {
  const { t } = useTranslation("jukebox");
  const Icon = mode === "one" ? Repeat1 : Repeat;

  return (
    <PlayerModeButton
      label={t(`player.repeat.${mode}`)}
      active={mode !== "off"}
      icon={<Icon aria-hidden="true" />}
      onClick={onCycle}
      className={className}
    />
  );
}
