import { useTranslation } from "react-i18next";
import Paginate from "@/components/Paginate";
import ImageCard from "@/features/Gallery/components/ImageCard";
import { IMAGES_PER_PAGE } from "@/features/Gallery/hooks/useGallery";
import type { GalleryImage } from "@/features/Gallery/types/gallery";

interface GalleryImagesProps {
  readonly images: readonly GalleryImage[];
  // Intitulé de la catégorie, qui nomme ses images.
  readonly title: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onViewImage: (id: string) => void;
}

export default function GalleryImages({
  images,
  title,
  page,
  totalPages,
  onPageChange,
  onViewImage,
}: GalleryImagesProps) {
  const { t } = useTranslation("gallery");

  if (images.length === 0) {
    return (
      <p className="py-12 text-center text-lg text-muted-foreground">
        {t("images.empty")}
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

  // Rang dans toute la catégorie, pas seulement dans la page.
  const firstNumber = (page - 1) * IMAGES_PER_PAGE + 1;

  return (
    <div
      role="region"
      aria-label={t("images.regionLabel")}
      className="space-y-5"
    >
      {pagination}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => (
          <li key={image.id}>
            <ImageCard
              image={image}
              title={title}
              number={firstNumber + index}
              onView={onViewImage}
            />
          </li>
        ))}
      </ul>
      {pagination}
    </div>
  );
}
