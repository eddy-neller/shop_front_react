import { useTranslation } from "react-i18next";
import Paginate from "@/components/Paginate";
import SongCard from "@/features/Jukebox/components/SongCard";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";

interface SongsProps {
  readonly songs: readonly JukeboxSong[];
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onListen: (id: string) => void;
}

export default function Songs({
  songs,
  page,
  totalPages,
  onPageChange,
  onListen,
}: SongsProps) {
  const { t } = useTranslation("jukebox");

  if (songs.length === 0) {
    return (
      <p className="py-12 text-center text-lg text-muted-foreground">
        {t("songs.empty")}
      </p>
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

  return (
    <div
      role="region"
      aria-label={t("songs.regionLabel")}
      className="space-y-5"
    >
      {pagination}
      <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {songs.map((song) => (
          <li key={song.id}>
            <SongCard song={song} onListen={onListen} />
          </li>
        ))}
      </ul>
      {pagination}
    </div>
  );
}
