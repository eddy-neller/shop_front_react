import JukeboxPlayerBar from "@/features/Jukebox/components/JukeboxPlayerBar";
import { useJukeboxPlayerContext } from "@/features/Jukebox/contexts/JukeboxPlayerContext";

// Place la barre de lecture au bas de l'écran, sur toutes les pages, tant
// qu'un morceau est chargé. Rien avant : la barre et ses traductions ne se
// chargent qu'une fois la musique lancée depuis le jukebox.
export default function JukeboxPlayerDock() {
  const player = useJukeboxPlayerContext();

  if (!player.song) return null;

  return (
    <div className="sticky bottom-4 z-30 container mx-auto mb-8 px-4">
      <JukeboxPlayerBar player={player} />
    </div>
  );
}
