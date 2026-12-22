import { useEffect, useEffectEvent } from "react";

// Pas d'un saut arrière ou avant quand le système n'en donne pas.
const DEFAULT_SEEK_OFFSET = 10;

// Commandes reçues tant qu'un morceau est chargé ; « suivant » suit `hasNext`.
const ACTIONS: readonly MediaSessionAction[] = [
  "play",
  "pause",
  "previoustrack",
  "seekto",
  "seekbackward",
  "seekforward",
  "stop",
];

export interface MediaSessionTrack {
  readonly title: string;
  readonly artist?: string;
  readonly album?: string;
}

interface UseMediaSessionOptions {
  // Le morceau chargé ; sans morceau, la session est rendue au navigateur.
  readonly track: MediaSessionTrack | undefined;
  readonly playing: boolean;
  // En secondes.
  readonly position: number;
  readonly duration: number;
  readonly hasNext: boolean;
  onPlay: () => void;
  onPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onStop: () => void;
}

const isSupported = () =>
  typeof navigator !== "undefined" && "mediaSession" in navigator;

// Un navigateur refuse les commandes qu'il ne connaît pas (« stop » sur un
// Safari ancien) : elles sont ignorées.
const setHandler = (
  session: MediaSession,
  action: MediaSessionAction,
  handler: MediaSessionActionHandler | null
) => {
  try {
    session.setActionHandler(action, handler);
  } catch {
    // Commande non prise en charge.
  }
};

// Relie le lecteur à la Media Session du système : titre affiché par l'OS,
// touches multimédia du clavier, casque, écran de verrouillage.
export const useMediaSession = ({
  track,
  playing,
  position,
  duration,
  hasNext,
  onPlay,
  onPause,
  onPrevious,
  onNext,
  onSeek,
  onStop,
}: UseMediaSessionOptions) => {
  const active = !!track;
  const title = track?.title;
  const artist = track?.artist;
  const album = track?.album;

  // Lue à l'appel : la commande voit toujours le lecteur tel qu'il est.
  const handleAction = useEffectEvent(
    (action: MediaSessionAction, details: MediaSessionActionDetails) => {
      const offset = details.seekOffset ?? DEFAULT_SEEK_OFFSET;

      switch (action) {
        case "play":
          onPlay();
          break;
        case "pause":
          onPause();
          break;
        case "previoustrack":
          onPrevious();
          break;
        case "nexttrack":
          onNext();
          break;
        case "seekto":
          if (details.seekTime !== undefined) onSeek(details.seekTime);
          break;
        case "seekbackward":
          onSeek(Math.max(0, position - offset));
          break;
        case "seekforward":
          onSeek(Math.min(duration, position + offset));
          break;
        case "stop":
          onStop();
          break;
        default:
          break;
      }
    }
  );

  useEffect(() => {
    if (!isSupported() || !active) return;
    // Le nettoyage rend la session qu'il a reçue.
    const session = navigator.mediaSession;

    for (const action of ACTIONS) {
      setHandler(session, action, (details) => handleAction(action, details));
    }

    return () => {
      for (const action of ACTIONS) setHandler(session, action, null);
      session.metadata = null;
      session.playbackState = "none";
    };
  }, [active]);

  // Sans morceau suivant, le système grise le bouton.
  useEffect(() => {
    if (!isSupported() || !active) return;
    const session = navigator.mediaSession;

    setHandler(
      session,
      "nexttrack",
      hasNext ? (details) => handleAction("nexttrack", details) : null
    );

    return () => setHandler(session, "nexttrack", null);
  }, [active, hasNext]);

  useEffect(() => {
    if (!isSupported() || title === undefined) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist,
      album,
    });
  }, [title, artist, album]);

  useEffect(() => {
    if (!isSupported() || !active) return;

    navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }, [active, playing]);

  // Le système en déduit la barre de progression de l'écran de verrouillage.
  useEffect(() => {
    if (!isSupported() || !active || !(duration > 0)) return;

    try {
      navigator.mediaSession.setPositionState({
        duration,
        position: Math.min(position, duration),
        playbackRate: 1,
      });
    } catch {
      // Position refusée (navigateur sans setPositionState).
    }
  }, [active, position, duration]);
};
