import { cn } from "@/lib/utils";

interface EqualizerProps {
  // Les barres s'arrêtent quand la lecture est en pause.
  readonly playing: boolean;
  readonly className?: string;
}

const BARS = ["0s", "-0.45s", "-0.2s", "-0.65s"];

// Égaliseur animé du morceau en cours.
export default function Equalizer({ playing, className }: EqualizerProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex h-4 items-end gap-0.5", className)}
    >
      {BARS.map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: delay }}
          className={cn(
            "h-full w-[3px] origin-bottom animate-equalizer rounded-full bg-current motion-reduce:animate-none motion-reduce:scale-y-60",
            !playing && "[animation-play-state:paused]"
          )}
        />
      ))}
    </span>
  );
}
