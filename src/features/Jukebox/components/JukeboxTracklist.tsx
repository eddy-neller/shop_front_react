import { Clock3, Flame, Headphones, MicVocal, Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import Paginate from "@/components/Paginate";
import Equalizer from "@/features/Jukebox/components/Equalizer";
import { SONGS_PER_PAGE } from "@/features/Jukebox/hooks/useJukebox";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import { formatDuration, formatFileSize } from "@/lib/utils/helper";
import { cn } from "@/lib/utils";

interface JukeboxTracklistProps {
  readonly songs: readonly JukeboxSong[];
  // Intitulé de la catégorie, qui nomme la liste.
  readonly title: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  // Morceau chargé dans le lecteur, joué ou en pause.
  readonly currentSongId?: string;
  readonly playing: boolean;
  // Joue le morceau `index` de la page, ou met en pause celui en cours.
  onPlaySong: (index: number) => void;
}

const ROW_GRID =
  "grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-4 px-3 sm:grid-cols-[2rem_minmax(0,1fr)_6rem_3.5rem]";

// Liste des morceaux, façon playlist : rang, titre, écoutes et durée. Toute la
// ligne lance le morceau ; celui en cours montre un égaliseur.
export default function JukeboxTracklist({
  songs,
  title,
  page,
  totalPages,
  onPageChange,
  currentSongId,
  playing,
  onPlaySong,
}: JukeboxTracklistProps) {
  const { t } = useTranslation("jukebox");

  if (songs.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-16 text-center">
        <span className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <MicVocal className="size-7" aria-hidden="true" />
        </span>
        <p className="text-lg font-medium text-foreground">
          {t("songs.empty")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("songs.emptyHint")}
        </p>
      </div>
    );
  }

  const pagination = totalPages > 1 && (
    <Paginate
      currentPage={page}
      pageCount={totalPages}
      onPageChange={onPageChange}
      previousLabel={t("pagination.previous")}
      nextLabel={t("pagination.next")}
    />
  );

  // Rang dans toute la catégorie, pas seulement dans la page.
  const firstNumber = (page - 1) * SONGS_PER_PAGE + 1;

  return (
    <div className="flex flex-col gap-6">
      {pagination}
      <div className="rounded-3xl border bg-card p-2 shadow-xs sm:p-3">
        <div
          aria-hidden="true"
          className={cn(
            ROW_GRID,
            "border-b pt-1 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase"
          )}
        >
          <span className="text-center">#</span>
          <span>{t("songs.columns.title")}</span>
          <span className="hidden justify-end sm:flex">
            <Headphones className="size-4" />
          </span>
          <span className="flex justify-end">
            <Clock3 className="size-4" />
          </span>
        </div>
        <ol
          role="list"
          aria-label={t("songs.listLabel", { title })}
          className="mt-1 flex flex-col"
        >
          {songs.map((song, index) => {
            const current = song.id === currentSongId;
            const number = firstNumber + index;
            const mostPlayed = number === 1 && song.nbListen > 0;

            return (
              <li
                key={song.id}
                aria-current={current ? "true" : undefined}
                className={cn(
                  ROW_GRID,
                  "group relative rounded-xl py-2.5 transition-colors hover:bg-muted/70 has-focus-visible:bg-muted/70",
                  current && "bg-primary/5 dark:bg-primary/10"
                )}
              >
                <span className="flex justify-center text-sm tabular-nums text-muted-foreground">
                  {current ? (
                    <Equalizer playing={playing} className="text-primary" />
                  ) : (
                    <>
                      <span className="group-hover:hidden">{number}</span>
                      <Play
                        className="hidden size-4 fill-current text-foreground group-hover:block"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </span>
                <div className="min-w-0">
                  {/* Le bouton s'étend à toute la ligne (`after:`). */}
                  <button
                    type="button"
                    onClick={() => onPlaySong(index)}
                    aria-label={
                      current && playing
                        ? t("songs.pause", { title: song.title })
                        : t("songs.play", { title: song.title })
                    }
                    className={cn(
                      "block max-w-full truncate text-left font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-solid focus-visible:after:outline-2 focus-visible:after:outline-primary",
                      current ? "text-primary" : "text-foreground"
                    )}
                  >
                    {song.title}
                  </button>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    {mostPlayed && (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                        <Flame className="size-3" aria-hidden="true" />
                        {t("songs.mostPlayed")}
                      </span>
                    )}
                    <span>{formatFileSize(song.weight)}</span>
                    {/* Sur mobile, les écoutes passent sous le titre. */}
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center gap-1 tabular-nums sm:hidden"
                    >
                      <Headphones className="size-3" />
                      {song.nbListen}
                    </span>
                    <span className="sr-only">
                      {t("songs.listens", { count: song.nbListen })}
                    </span>
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden justify-end text-sm tabular-nums text-muted-foreground sm:flex"
                >
                  {song.nbListen}
                </span>
                <span className="text-right text-sm tabular-nums text-muted-foreground">
                  {formatDuration(song.msDuration / 1000)}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {pagination}
    </div>
  );
}
