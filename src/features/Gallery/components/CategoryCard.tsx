import { Images } from "lucide-react";
import { useTranslation } from "react-i18next";
import CategorySummaryCard from "@/components/category/CategorySummaryCard";
import type { GalleryCategory } from "@/features/Gallery/types/gallery";

interface CategoryCardProps {
  readonly category: GalleryCategory;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const { t } = useTranslation("gallery");

  return (
    <CategorySummaryCard
      title={category.title}
      description={category.description}
      count={
        <>
          <Images className="size-3.5" aria-hidden="true" />
          {t("category.imageCount", { count: category.nbImage })}
        </>
      }
    />
  );
}
