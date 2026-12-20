import { useTranslation } from "react-i18next";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import CategoryCard from "@/features/Gallery/components/CategoryCard";
import GalleryImages from "@/features/Gallery/components/GalleryImages";
import {
  useCategory,
  useImageView,
  useImages,
} from "@/features/Gallery/hooks/useGallery";

interface GalleryCardProps {
  categoryId: string;
  page: number;
  onPageChange: (page: number) => void;
}

// La catégorie choisie : sa présentation, puis ses images.
export default function GalleryCard({
  categoryId,
  page,
  onPageChange,
}: GalleryCardProps) {
  const { t } = useTranslation("gallery");
  const category = useCategory(categoryId);
  const images = useImages(categoryId, page);
  const imageView = useImageView();

  if (category.isPending || images.isPending)
    return <Spinner loading fullscreen />;
  if (category.isError || images.isError) {
    return <ErrorLoadingCard message={t("errors.loadData")} />;
  }

  return (
    <div className="space-y-6">
      <CategoryCard category={category.data} />
      <GalleryImages
        images={images.data.items}
        title={category.data.title}
        page={page}
        totalPages={images.data.totalPages}
        onPageChange={onPageChange}
        onViewImage={imageView.mutate}
      />
    </div>
  );
}
