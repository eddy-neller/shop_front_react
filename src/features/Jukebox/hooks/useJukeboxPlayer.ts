import { useRef, useState, type SyntheticEvent } from "react";
import { useTranslation } from "react-i18next";
import { useSongListen } from "@/features/Jukebox/hooks/useJukebox";
import { useMediaSession } from "@/features/Jukebox/hooks/useMediaSession";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import { resolveStaticUrl } from "@/lib/utils/url";

// Au-delà, « précédent » revient au début du morceau en cours.
const RESTART_AFTER_SECONDS = 3;

interface PlayerQueue {
  // Copie de la liste lancée : la lecture continue quand le visiteur ouvre
  // une autre catégorie ou une autre page, qui n'ont plus ces morceaux.
  readonly songs: readonly JukeboxSong[];
  readonly index: number;
  // Intitulé de la catégorie d'où vient la liste.
  readonly source: string;
}

type AudioEvent = SyntheticEvent<HTMLAudioElement>;

// Le lecteur unique du jukebox : une file de morceaux et la balise <audio>
// qui la joue. La page le détient ; la barre de lecture affiche son état et
// les listes de morceaux le lancent, comme les commandes du système (Media
// Session).
export const useJukeboxPlayer = () => {
  const { t } = useTranslation("jukebox");
  const audioRef = useRef<HTMLAudioElement>(null);
  const [queue, setQueue] = useState<PlayerQueue | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  // 0 tant que le fichier n'a pas donné la sienne.
  const [loadedDuration, setLoadedDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const songListen = useSongListen();

  const song = queue ? queue.songs[queue.index] : undefined;
  const hasPrevious = !!queue && queue.index > 0;
  const hasNext = !!queue && queue.index < queue.songs.length - 1;
  // Celle de l'API en attendant celle du fichier.
  const duration =
    loadedDuration > 0 ? loadedDuration : (song?.msDuration ?? 0) / 1000;

  const goTo = (index: number) => {
    if (!queue) return;
    setQueue({ ...queue, index });
    setCurrentTime(0);
    setLoadedDuration(0);
  };

  const resume = () => {
    // Le navigateur peut refuser la lecture : l'état reste « en pause ».
    audioRef.current?.play().catch(() => setPlaying(false));
  };

  const pause = () => audioRef.current?.pause();

  const toggle = () => {
    if (audioRef.current?.paused) {
      resume();
    } else {
      pause();
    }
  };

  // Joue le morceau `index` de `songs` ; sur le morceau en cours, met en
  // pause ou reprend. Un nouveau morceau démarre seul (`autoPlay`).
  const playAt = (
    songs: readonly JukeboxSong[],
    index: number,
    source: string
  ) => {
    const target = songs[index];
    if (!target) return;

    if (target.id === song?.id) {
      toggle();
      return;
    }

    setQueue({ songs: [...songs], index, source });
    setCurrentTime(0);
    setLoadedDuration(0);
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const next = () => {
    if (queue && hasNext) goTo(queue.index + 1);
  };

  const previous = () => {
    if (!queue) return;

    if (hasPrevious && currentTime <= RESTART_AFTER_SECONDS) {
      goTo(queue.index - 1);
    } else {
      seek(0);
    }
  };

  const changeVolume = (value: number) => {
    const audio = audioRef.current;
    if (audio) audio.volume = value;
    setVolume(value);
    setMuted(value === 0);
  };

  const toggleMute = () => setMuted((prev) => !prev);

  const close = () => {
    audioRef.current?.pause();
    setQueue(null);
    setPlaying(false);
    setCurrentTime(0);
    setLoadedDuration(0);
  };

  useMediaSession({
    track: song && {
      title: song.title,
      artist: queue?.source,
      album: t("title"),
    },
    playing,
    position: currentTime,
    duration,
    hasNext,
    onPlay: resume,
    onPause: pause,
    onPrevious: previous,
    onNext: next,
    onSeek: seek,
    onStop: close,
  });

  // Propriétés de la balise <audio> : elle rapporte ici ce qu'elle joue.
  const audioProps = {
    ref: audioRef,
    src: song ? resolveStaticUrl(song.songUrl) : undefined,
    muted,
    // Le volume n'est pas un attribut : une nouvelle balise le reprend.
    onLoadStart: () => {
      if (audioRef.current) audioRef.current.volume = volume;
    },
    // Une écoute compte quand la lecture part du début, pas à chaque reprise
    // après une pause.
    onPlay: (event: AudioEvent) => {
      setPlaying(true);
      if (song && event.currentTarget.currentTime === 0) {
        songListen.mutate(song.id);
      }
    },
    onPause: () => setPlaying(false),
    onTimeUpdate: (event: AudioEvent) =>
      setCurrentTime(event.currentTarget.currentTime),
    onDurationChange: (event: AudioEvent) => {
      const value = event.currentTarget.duration;
      if (Number.isFinite(value)) setLoadedDuration(value);
    },
    onEnded: () => {
      if (hasNext) {
        next();
      } else {
        setPlaying(false);
      }
    },
  };

  return {
    song,
    source: queue?.source,
    playing,
    currentTime,
    duration,
    volume,
    muted,
    hasNext,
    audioProps,
    playAt,
    toggle,
    next,
    previous,
    seek,
    changeVolume,
    toggleMute,
    close,
  };
};

export type JukeboxPlayer = ReturnType<typeof useJukeboxPlayer>;
