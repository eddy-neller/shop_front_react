import { createContext, use, type ReactNode } from "react";
import {
  useJukeboxPlayer,
  type JukeboxPlayer,
} from "@/features/Jukebox/hooks/useJukeboxPlayer";

/**
 * Le lecteur du jukebox, partagé par tout le site : monté dans MainLayout,
 * qui ne se démonte jamais, il continue de jouer quand on quitte le jukebox.
 * La page du jukebox le pilote, la barre de lecture l'affiche.
 *
 * Seuls ces deux-là le lisent : le provider rend ses `children` tels quels,
 * le reste du layout ne suit pas la progression du morceau.
 */
const JukeboxPlayerContext = createContext<JukeboxPlayer | undefined>(
  undefined
);
JukeboxPlayerContext.displayName = "JukeboxPlayerContext";

export const useJukeboxPlayerContext = () => {
  const player = use(JukeboxPlayerContext);
  if (!player)
    throw new Error(
      "useJukeboxPlayerContext must be used within a JukeboxPlayerProvider"
    );
  return player;
};

interface JukeboxPlayerProviderProps {
  readonly children: ReactNode;
}

export const JukeboxPlayerProvider = ({
  children,
}: JukeboxPlayerProviderProps) => {
  const player = useJukeboxPlayer();

  return <JukeboxPlayerContext value={player}>{children}</JukeboxPlayerContext>;
};
