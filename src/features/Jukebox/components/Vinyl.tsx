import { coverStyle } from "@/features/Jukebox/utils/cover";
import { cn } from "@/lib/utils";

interface VinylProps {
  // Identifiant de la catégorie : l'étiquette prend sa couleur.
  readonly seed: string;
  // Le disque tourne (lecture en cours).
  readonly spinning?: boolean;
  // Taille et position, données par le parent.
  readonly className?: string;
}

// Les sillons d'un disque noir, quel que soit le thème.
const GROOVES = {
  backgroundImage:
    "repeating-radial-gradient(circle at center, #1c1c1f 0 1.5px, #09090b 1.5px 3.5px)",
};
// Reflets : sans eux, un disque qui tourne paraît immobile.
const SHEEN = {
  backgroundImage:
    "conic-gradient(from 20deg, transparent 0 10%, rgb(255 255 255 / 0.16) 16%, transparent 22% 58%, rgb(255 255 255 / 0.12) 64%, transparent 70%)",
};

// Disque vinyle décoratif, étiqueté à la couleur de sa catégorie.
export default function Vinyl({
  seed,
  spinning = false,
  className,
}: VinylProps) {
  return (
    <div
      aria-hidden="true"
      style={GROOVES}
      className={cn(
        "aspect-square rounded-full shadow-2xl ring-1 ring-black/40",
        spinning && "animate-vinyl motion-reduce:animate-none",
        className
      )}
    >
      <div className="relative size-full rounded-full" style={SHEEN}>
        <div
          className="absolute inset-[33%] rounded-full ring-2 ring-black/40"
          style={coverStyle(seed)}
        />
        <div className="absolute inset-[47%] rounded-full bg-zinc-950" />
      </div>
    </div>
  );
}
