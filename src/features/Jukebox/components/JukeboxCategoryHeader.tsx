import type { ReactNode } from "react";
import {
  ChevronRight,
  FolderTree,
  Layers,
  ListMusic,
  Music,
  Pause,
  Play,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import ShuffleButton from "@/features/Jukebox/components/ShuffleButton";
import Vinyl from "@/features/Jukebox/components/Vinyl";
import type { JukeboxCategory } from "@/features/Jukebox/types/jukebox";
import { coverStyle } from "@/features/Jukebox/utils/cover";
import { categoryLink } from "@/lib/utils/categoryLink";

interface JukeboxCategoryHeaderProps {
  readonly category: JukeboxCategory;
  // Un morceau de cette liste joue : le disque tourne, le bouton met en pause.
  readonly playing: boolean;
  // Lance la liste ; absent quand la page n'a pas de morceau.
  onPlay?: () => void;
  readonly shuffle: boolean;
  onToggleShuffle: () => void;
}

const Stat = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <li className="inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 text-sm font-medium text-foreground backdrop-blur-sm">
    {icon}
    {children}
  </li>
);

// Présentation de la catégorie choisie, façon playlist : sa pochette d'où sort
// un vinyle, ses parents, son titre, sa description, ses chiffres et le
// bouton qui lance ses morceaux.
export default function JukeboxCategoryHeader({
  category,
  playing,
  onPlay,
  shuffle,
  onToggleShuffle,
}: JukeboxCategoryHeaderProps) {
  const { t } = useTranslation("jukebox");

  return (
    <header className="relative isolate overflow-hidden rounded-3xl border bg-card p-6 shadow-xs sm:p-8">
      <div
        aria-hidden="true"
        style={coverStyle(category.id)}
        className="absolute -inset-24 -z-10 opacity-20 blur-3xl dark:opacity-25"
      />

      <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <div className="relative mr-12 w-40 shrink-0 sm:w-52">
          <Vinyl
            seed={category.id}
            spinning={playing}
            className="absolute top-[4%] left-[30%] w-[92%]"
          />
          <div
            style={coverStyle(category.id)}
            className="relative flex aspect-square items-center justify-center rounded-2xl shadow-xl ring-1 ring-black/10"
          >
            <ListMusic
              className="size-14 text-white/85 drop-shadow"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          {category.ancestors.length > 0 && (
            <nav aria-label={t("category.trailLabel")} className="mb-2">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                {category.ancestors.map((ancestor) => (
                  <li
                    key={ancestor.id}
                    className="inline-flex items-center gap-1"
                  >
                    <Link
                      to={categoryLink(ancestor.id)}
                      className="rounded-sm hover:text-foreground hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {ancestor.title}
                    </Link>
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <p className="text-xs font-semibold tracking-widest text-primary uppercase">
            {t("category.playlist")}
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight wrap-break-word text-foreground sm:text-5xl">
            {category.title}
          </h2>
          {category.description && (
            <p className="mt-3 max-w-3xl text-pretty text-muted-foreground">
              {category.description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {onPlay && (
              <Button
                type="button"
                size="lg"
                onClick={onPlay}
                className="rounded-full px-6 shadow-lg transition-transform hover:scale-105 motion-reduce:hover:scale-100"
              >
                {playing ? (
                  <Pause className="fill-current" aria-hidden="true" />
                ) : (
                  <Play className="fill-current" aria-hidden="true" />
                )}
                {playing ? t("category.pause") : t("category.play")}
              </Button>
            )}
            {onPlay && (
              <ShuffleButton active={shuffle} onToggle={onToggleShuffle} />
            )}
            <ul role="list" className="flex flex-wrap gap-2">
              {/* Une catégorie qui range tout dans ses sous-catégories
                  n'affiche pas « 0 morceau ». */}
              {(category.nbSong > 0 || !category.hasChildren) && (
                <Stat
                  icon={
                    <Music className="size-4 text-primary" aria-hidden="true" />
                  }
                >
                  {t("category.songCount", { count: category.nbSong })}
                </Stat>
              )}
              {category.nbChildren > 0 && (
                <Stat
                  icon={
                    <FolderTree
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                  }
                >
                  {t("category.childCount", { count: category.nbChildren })}
                </Stat>
              )}
              {category.nbSongTotal !== category.nbSong && (
                <Stat
                  icon={
                    <Layers
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                  }
                >
                  {t("category.branchCount", { count: category.nbSongTotal })}
                </Stat>
              )}
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
