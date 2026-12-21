import type { SyntheticEvent } from "react";
import { Headphones } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import { formatFileSize } from "@/lib/utils/helper";
import { resolveStaticUrl } from "@/lib/utils/url";

interface SongCardProps {
  readonly song: JukeboxSong;
  onListen: (id: string) => void;
}

export default function SongCard({ song, onListen }: SongCardProps) {
  const { t } = useTranslation("jukebox");

  // Une écoute compte quand la lecture part du début, pas à chaque reprise
  // après une pause.
  const handlePlay = (event: SyntheticEvent<HTMLAudioElement>) => {
    if (event.currentTarget.currentTime === 0) {
      onListen(song.id);
    }
  };

  return (
    <Card className="h-full gap-0 py-0">
      <CardHeader className="gap-1.5 border-b p-4 [.border-b]:pb-4">
        <h3 className="wrap-break-word">
          {t("songs.dotTitlePrefix")}
          <b>{song.title}</b>
        </h3>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        {/* Rien n'est chargé avant la lecture : la durée vient de l'API. */}
        <audio
          src={resolveStaticUrl(song.songUrl)}
          title={song.title}
          aria-label={t("songs.player", { title: song.title })}
          controls
          preload="none"
          onPlay={handlePlay}
          className="w-full"
        />
      </CardContent>
      <CardFooter className="justify-between gap-2 border-t px-4 py-2 text-xs [.border-t]:pt-2 text-muted-foreground">
        <span>
          {t("songs.details", {
            duration: song.duration,
            weight: formatFileSize(song.weight),
          })}
        </span>
        <span className="inline-flex items-center gap-1">
          <Headphones className="size-3.5" aria-hidden="true" />
          <span aria-hidden="true">{song.nbListen}</span>
          <span className="sr-only">
            {t("songs.listens", { count: song.nbListen })}
          </span>
        </span>
      </CardFooter>
    </Card>
  );
}
