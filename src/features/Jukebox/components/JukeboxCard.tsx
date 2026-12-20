import { useTranslation } from "react-i18next";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import CategoryCard from "@/features/Jukebox/components/CategoryCard";
import Songs from "@/features/Jukebox/components/Songs";
import {
  useCategory,
  useSongListen,
  useSongs,
} from "@/features/Jukebox/hooks/useJukebox";

interface JukeboxCardProps {
  categoryId: string;
  page: number;
  onPageChange: (page: number) => void;
}

// La catégorie choisie : sa présentation, puis ses morceaux.
export default function JukeboxCard({
  categoryId,
  page,
  onPageChange,
}: JukeboxCardProps) {
  const { t } = useTranslation("jukebox");
  const category = useCategory(categoryId);
  const songs = useSongs(categoryId, page);
  const songListen = useSongListen(categoryId, page);

  if (category.isPending || songs.isPending)
    return <Spinner loading fullscreen />;
  if (category.isError || songs.isError) {
    return <ErrorLoadingCard message={t("errors.loadData")} />;
  }

  return (
    <div className="space-y-6">
      <CategoryCard category={category.data} />
      <Songs
        songs={songs.data.items}
        page={page}
        totalPages={songs.data.totalPages}
        onPageChange={onPageChange}
        onListen={songListen.mutate}
      />
    </div>
  );
}
