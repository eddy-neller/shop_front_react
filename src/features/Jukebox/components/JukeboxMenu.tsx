import { useTranslation } from "react-i18next";
import CategoryMenu from "@/components/CategoryMenu";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import { useCategories } from "@/features/Jukebox/hooks/useJukebox";
import { getCategoryChildren } from "@/features/Jukebox/lib/api/jukebox";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";

// Les morceaux rangés dans la catégorie même : ceux que sa page affiche.
const countSongs = (category: JukeboxCategorySummary) => category.nbSong;

interface JukeboxMenuProps {
  // Sélection détenue par la page : le menu l'affiche et signale un clic.
  selectedCategoryId: string | null;
  onSelectCategory: (id: string) => void;
}

export default function JukeboxMenu({
  selectedCategoryId,
  onSelectCategory,
}: JukeboxMenuProps) {
  const { t } = useTranslation("jukebox");
  const { data: categories, isPending, isError } = useCategories();

  if (isPending) return <Spinner loading={isPending} />;
  if (isError) {
    return <ErrorLoadingCard message={t("errors.loadCategories")} />;
  }

  return (
    <CategoryMenu
      rawCategories={categories}
      getCategoryChildren={getCategoryChildren}
      getCount={countSongs}
      selectedCategoryId={selectedCategoryId}
      onSelectCategory={onSelectCategory}
    />
  );
}
