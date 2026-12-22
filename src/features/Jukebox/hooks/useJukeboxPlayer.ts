import { useRef, useState, type SyntheticEvent } from "react";
import { useTranslation } from "react-i18next";
import { useSongListen } from "@/features/Jukebox/hooks/useJukebox";
import { useMediaSession } from "@/features/Jukebox/hooks/useMediaSession";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import {
  createQueue,
  currentIndex,
  currentSong,
  hasPreviousSong,
  listOrder,
  moveTo,
  nextPosition,
  nextRepeatMode,
  randomIndex,
  reorder,
  shuffledOrder,
  type PlayQueue,
  type RepeatMode,
} from "@/features/Jukebox/utils/playQueue";
import { resolveStaticUrl } from "@/lib/utils/url";

// Au-delà, « précédent » revient au début du morceau en cours.
const RESTART_AFTER_SECONDS = 3;

// Ensemble : le mode aléatoire décide de l'ordre de la file.
interface Playback {
  readonly queue: PlayQueue | null;
  readonly shuffle: boolean;
}

type AudioEvent = SyntheticEvent<HTMLAudioElement>;

// Le lecteur unique du jukebox : une file de morceaux et la balise <audio>
// qui la joue. JukeboxPlayerProvider le détient pour tout le site ; la barre
// de lecture affiche son état et les listes de morceaux le lancent, comme les
// commandes du système (Media Session).
export const useJukeboxPlayer = () => {
  // Monté dans le layout : il n'attend pas les traductions du jukebox, déjà
  // chargées quand un morceau joue.
  const { t } = useTranslation("jukebox", { useSuspense: false });
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playback, setPlayback] = useState<Playback>({
    queue: null,
    shuffle: false,
  });
  const { queue, shuffle } = playback;
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  // 0 tant que le fichier n'a pas donné la sienne.
  const [loadedDuration, setLoadedDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const songListen = useSongListen();

  const song = queue ? currentSong(queue) : undefined;
  const hasPrevious = !!queue && hasPreviousSong(queue);
  const following = queue ? nextPosition(queue, repeat) : null;
  // En répétant la liste, le dernier morceau a lui aussi un suivant.
  const hasNext = following !== null;
  // Celle de l'API en attendant celle du fichier.
  const duration =
    loadedDuration > 0 ? loadedDuration : (song?.msDuration ?? 0) / 1000;

  const setQueue = (next: PlayQueue | null) => {
    setPlayback((prev) => ({ ...prev, queue: next }));
    setCurrentTime(0);
    setLoadedDuration(0);
  };

  const goTo = (position: number) => {
    if (queue) setQueue(moveTo(queue, position));
  };

  // Reprend le morceau en cours du début ; la relance compte une écoute.
  const restart = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    resume();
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

    const order = shuffle
      ? shuffledOrder(songs.length, index)
      : listOrder(songs.length);
    setQueue(createQueue(songs, index, source, order));
  };

  // Lance toute la liste : au début, ou sur un morceau au hasard en mode
  // aléatoire. Si elle joue déjà, met en pause ou reprend.
  const playList = (songs: readonly JukeboxSong[], source: string) => {
    if (songs.length === 0) return;

    if (songs.some((item) => item.id === song?.id)) {
      toggle();
      return;
    }

    playAt(songs, shuffle ? randomIndex(songs.length) : 0, source);
  };

  // Mélange la suite de la file, le morceau en cours en tête ; sans le mode
  // aléatoire, la file reprend l'ordre de la liste depuis ce morceau.
  const toggleShuffle = () => {
    // Tiré ici : un updater doit rester pur.
    const drawn = queue
      ? shuffledOrder(queue.songs.length, currentIndex(queue))
      : [];

    setPlayback((prev) => ({
      shuffle: !prev.shuffle,
      queue:
        prev.queue &&
        reorder(
          prev.queue,
          prev.shuffle ? listOrder(prev.queue.songs.length) : drawn
        ),
    }));
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const next = () => {
    if (!queue || following === null) return;

    // Une liste d'un seul morceau, répétée, revient sur lui : même source,
    // la balise ne relance rien d'elle-même.
    if (following === queue.position) {
      restart();
    } else {
      goTo(following);
    }
  };

  const cycleRepeat = () => setRepeat((prev) => nextRepeatMode(prev));

  const previous = () => {
    if (!queue) return;

    if (hasPrevious && currentTime <= RESTART_AFTER_SECONDS) {
      goTo(queue.position - 1);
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
      if (repeat === "one") {
        restart();
      } else if (hasNext) {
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
    shuffle,
    repeat,
    hasNext,
    audioProps,
    playAt,
    playList,
    toggleShuffle,
    cycleRepeat,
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
