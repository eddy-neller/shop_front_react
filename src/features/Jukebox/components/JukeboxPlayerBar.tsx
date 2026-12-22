import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import RepeatButton from "@/features/Jukebox/components/RepeatButton";
import ShuffleButton from "@/features/Jukebox/components/ShuffleButton";
import Vinyl from "@/features/Jukebox/components/Vinyl";
import type { JukeboxPlayer } from "@/features/Jukebox/hooks/useJukeboxPlayer";
import { formatDuration } from "@/lib/utils/helper";
import { cn } from "@/lib/utils";

interface SliderProps {
  readonly label: string;
  readonly valueText?: string;
  readonly value: number;
  readonly max: number;
  readonly step: number;
  onChange: (value: number) => void;
  readonly className?: string;
}

// Curseur fin : un vrai <input type="range">, transparent, posé sur la
// barre dessinée ; il garde le clavier et le nom accessible.
const Slider = ({
  label,
  valueText,
  value,
  max,
  step,
  onChange,
  className,
}: SliderProps) => {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <div
      className={cn(
        "group/slider relative flex h-4 items-center rounded-full has-focus-visible:outline-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
        className
      )}
    >
      <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/15">
        <div
          className="h-full rounded-full bg-foreground transition-colors group-hover/slider:bg-primary"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute size-3 -translate-x-1/2 rounded-full bg-foreground opacity-0 shadow transition-opacity group-hover/slider:opacity-100 group-has-focus-visible/slider:opacity-100"
        style={{ left: `${percent}%` }}
      />
      <input
        type="range"
        min={0}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        aria-label={label}
        aria-valuetext={valueText}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      />
    </div>
  );
};

interface JukeboxPlayerBarProps {
  // Le lecteur du site, qui joue un morceau.
  readonly player: JukeboxPlayer;
}

// Barre de lecture : le morceau en cours, les commandes, la progression et le
// volume. Elle porte la balise <audio> ; JukeboxPlayerDock la colle au bas de
// l'écran.
export default function JukeboxPlayerBar({ player }: JukeboxPlayerBarProps) {
  const { t } = useTranslation("jukebox");
  const { song, playing, currentTime, duration, volume, muted } = player;

  if (!song) return null;

  const elapsed = formatDuration(currentTime);
  const total = formatDuration(duration);

  return (
    <section
      aria-label={t("player.label")}
      className="rounded-2xl border bg-card/90 p-3 shadow-2xl backdrop-blur-xl sm:px-4"
    >
      {/* Un nouveau morceau démarre seul : le visiteur l'a lancé d'un clic. */}
      <audio {...player.audioProps} autoPlay preload="auto" />

      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)] md:gap-x-6">
        <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-3">
          <Vinyl
            seed={song.categoryId}
            spinning={playing}
            className="size-11 shrink-0 sm:size-12"
          />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              {t("player.nowPlaying")}
            </p>
            <p className="truncate font-semibold text-foreground">
              {song.title}
            </p>
            {player.source && (
              <p className="truncate text-xs text-muted-foreground">
                {player.source}
              </p>
            )}
          </div>
        </div>

        {/* Sur mobile, commandes et progression se rangent dans la grille ;
            plus large, elles s'empilent au centre. */}
        <div className="contents md:col-start-2 md:row-start-1 md:flex md:flex-col md:gap-1.5">
          <div className="col-start-2 row-start-1 flex items-center justify-center gap-1 sm:gap-2">
            {/* Sur mobile, la place manque : l'aléatoire reste dans l'en-tête
                de la playlist, la répétition attend un écran plus large. */}
            <ShuffleButton
              active={player.shuffle}
              onToggle={player.toggleShuffle}
              className="hidden sm:inline-flex"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={player.previous}
              aria-label={t("player.previous")}
              className="rounded-full"
            >
              <SkipBack className="fill-current" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon-lg"
              onClick={player.toggle}
              aria-label={playing ? t("player.pause") : t("player.play")}
              className="rounded-full bg-foreground text-background shadow-md transition-transform hover:scale-105 hover:bg-foreground/90 motion-reduce:hover:scale-100"
            >
              {playing ? (
                <Pause className="size-5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="size-5 fill-current" aria-hidden="true" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={player.next}
              disabled={!player.hasNext}
              aria-label={t("player.next")}
              className="rounded-full"
            >
              <SkipForward className="fill-current" aria-hidden="true" />
            </Button>
            <RepeatButton
              mode={player.repeat}
              onCycle={player.cycleRepeat}
              className="hidden sm:inline-flex"
            />
          </div>

          <div className="col-span-3 row-start-2 flex items-center gap-3 text-xs tabular-nums text-muted-foreground md:col-span-1">
            <span className="w-10 text-right">{elapsed}</span>
            <Slider
              label={t("player.seek")}
              valueText={t("player.position", {
                current: elapsed,
                duration: total,
              })}
              value={currentTime}
              max={duration}
              step={1}
              onChange={player.seek}
              className="flex-1"
            />
            <span className="w-10">{total}</span>
          </div>
        </div>

        <div className="col-start-3 row-start-1 flex items-center justify-end gap-1">
          <div className="hidden items-center gap-1 md:flex">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={player.toggleMute}
              aria-label={muted ? t("player.unmute") : t("player.mute")}
              aria-pressed={muted}
              className="rounded-full"
            >
              {muted ? (
                <VolumeX aria-hidden="true" />
              ) : (
                <Volume2 aria-hidden="true" />
              )}
            </Button>
            <Slider
              label={t("player.volume")}
              valueText={`${Math.round((muted ? 0 : volume) * 100)} %`}
              value={muted ? 0 : volume}
              max={1}
              step={0.05}
              onChange={player.changeVolume}
              className="w-24"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={player.close}
            aria-label={t("player.close")}
            className="rounded-full"
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
