import { Music } from "lucide-react";
import { useTranslation } from "react-i18next";
import CategorySummaryCard from "@/components/category/CategorySummaryCard";
import type { JukeboxCategory } from "@/features/Jukebox/types/jukebox";

interface CategoryCardProps {
  readonly category: JukeboxCategory;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const { t } = useTranslation("jukebox");

  return (
    <CategorySummaryCard
      title={category.title}
      description={category.description}
      count={
        <>
          <Music className="size-3.5" aria-hidden="true" />
          {t("category.songCount", { count: category.nbSong })}
        </>
      }
    />
  );
}
