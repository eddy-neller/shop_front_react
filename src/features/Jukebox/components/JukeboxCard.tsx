import { ArrowDownWideNarrow } from "lucide-react";
import { useTranslation } from "react-i18next";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import CategorySection from "@/components/category/CategorySection";
import JukeboxCategoryHeader from "@/features/Jukebox/components/JukeboxCategoryHeader";
import JukeboxSkeleton from "@/features/Jukebox/components/JukeboxSkeleton";
import JukeboxSubcategories from "@/features/Jukebox/components/JukeboxSubcategories";
import JukeboxTracklist from "@/features/Jukebox/components/JukeboxTracklist";
import { useCategory, useSongs } from "@/features/Jukebox/hooks/useJukebox";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import { isPastLastPage } from "@/lib/utils/pageParam";

interface JukeboxCardProps {
  categoryId: string;
  page: number;
  onPageChange: (page: number) => void;
  // Morceau chargé dans le lecteur de la page, joué ou en pause.
  readonly currentSongId?: string;
  readonly playing: boolean;
  // Lecture aléatoire du lecteur.
  readonly shuffle: boolean;
  // Lance le morceau `index` de `songs` ; `source` nomme la liste.
  onPlaySong: (
    songs: readonly JukeboxSong[],
    index: number,
    source: string
  ) => void;
  // Lance toute la liste, ou met en pause celle qui joue.
  onPlayList: (songs: readonly JukeboxSong[], source: string) => void;
  onToggleShuffle: () => void;
}

// La catégorie choisie : sa présentation, ses sous-catégories, puis ses
// morceaux.
export default function JukeboxCard({
  categoryId,
  page,
  onPageChange,
  currentSongId,
  playing,
  shuffle,
  onPlaySong,
  onPlayList,
  onToggleShuffle,
}: JukeboxCardProps) {
  const { t } = useTranslation("jukebox");
  const category = useCategory(categoryId);
  const songs = useSongs(categoryId, page);

  if (category.isPending || songs.isPending) return <JukeboxSkeleton />;
  if (category.isError || songs.isError) {
    return <ErrorLoadingCard message={t("errors.loadData")} />;
  }

  if (isPastLastPage(page, songs.data.totalPages)) {
    return (
      <LastPageRedirect
        totalPages={songs.data.totalPages}
        isFetching={songs.isFetching}
      />
    );
  }

  const { hasChildren, nbChildren, title } = category.data;
  const items = songs.data.items;
  const currentIndex = items.findIndex((song) => song.id === currentSongId);
  // Une catégorie qui range ses morceaux dans ses sous-catégories n'a pas de
  // liste vide à montrer.
  const showSongs = items.length > 0 || !hasChildren;
  const playSong = (index: number) => onPlaySong(items, index, title);

  return (
    <div className="flex flex-col gap-12">
      <JukeboxCategoryHeader
        category={category.data}
        playing={playing && currentIndex >= 0}
        onPlay={items.length > 0 ? () => onPlayList(items, title) : undefined}
        shuffle={shuffle}
        onToggleShuffle={onToggleShuffle}
      />
      {hasChildren && (
        <JukeboxSubcategories parentId={categoryId} count={nbChildren} />
      )}
      {showSongs && (
        <CategorySection
          title={t("category.songs")}
          aside={
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <ArrowDownWideNarrow className="size-4" aria-hidden="true" />
              {t("category.sortedBy")}
            </span>
          }
        >
          <JukeboxTracklist
            songs={items}
            title={title}
            page={page}
            totalPages={songs.data.totalPages}
            onPageChange={onPageChange}
            currentSongId={currentSongId}
            playing={playing}
            onPlaySong={playSong}
          />
        </CategorySection>
      )}
    </div>
  );
}
