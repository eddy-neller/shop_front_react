import { ArrowDownWideNarrow } from "lucide-react";
import { useTranslation } from "react-i18next";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import CategorySection from "@/components/category/CategorySection";
import GalleryCategoryHeader from "@/features/Gallery/components/GalleryCategoryHeader";
import GalleryImages from "@/features/Gallery/components/GalleryImages";
import GallerySkeleton from "@/features/Gallery/components/GallerySkeleton";
import GallerySubcategories from "@/features/Gallery/components/GallerySubcategories";
import {
  useCategory,
  useImageView,
  useImages,
} from "@/features/Gallery/hooks/useGallery";
import { isPastLastPage } from "@/lib/utils/pageParam";

interface GalleryCardProps {
  categoryId: string;
  page: number;
  onPageChange: (page: number) => void;
}

// La catégorie choisie : sa présentation, ses sous-catégories, puis ses images.
export default function GalleryCard({
  categoryId,
  page,
  onPageChange,
}: GalleryCardProps) {
  const { t } = useTranslation("gallery");
  const category = useCategory(categoryId);
  const images = useImages(categoryId, page);
  const imageView = useImageView();

  if (category.isPending || images.isPending) return <GallerySkeleton />;
  if (category.isError || images.isError) {
    return <ErrorLoadingCard message={t("errors.loadData")} />;
  }

  if (isPastLastPage(page, images.data.totalPages)) {
    return (
      <LastPageRedirect
        totalPages={images.data.totalPages}
        isFetching={images.isFetching}
      />
    );
  }

  const { hasChildren, nbChildren, title } = category.data;
  // Une catégorie qui range ses images dans ses sous-catégories n'a pas de
  // grille vide à montrer.
  const showImages = images.data.items.length > 0 || !hasChildren;

  return (
    <div className="flex flex-col gap-12">
      <GalleryCategoryHeader category={category.data} />
      {hasChildren && (
        <GallerySubcategories parentId={categoryId} count={nbChildren} />
      )}
      {showImages && (
        <CategorySection
          title={t("category.images")}
          aside={
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <ArrowDownWideNarrow className="size-4" aria-hidden="true" />
              {t("category.sortedBy")}
            </span>
          }
        >
          <GalleryImages
            images={images.data.items}
            title={title}
            page={page}
            totalPages={images.data.totalPages}
            onPageChange={onPageChange}
            onViewImage={imageView.mutate}
          />
        </CategorySection>
      )}
    </div>
  );
}
