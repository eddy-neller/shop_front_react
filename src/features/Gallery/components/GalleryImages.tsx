import { ImageOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import Paginate from "@/components/Paginate";
import ImageCard from "@/features/Gallery/components/ImageCard";
import { IMAGES_PER_PAGE } from "@/features/Gallery/hooks/useGallery";
import type { GalleryImage } from "@/features/Gallery/types/gallery";
import { cn } from "@/lib/utils";

interface GalleryImagesProps {
  readonly images: readonly GalleryImage[];
  // Intitulé de la catégorie, qui nomme ses images.
  readonly title: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onViewImage: (id: string) => void;
}

// Grille « bento » : sur la première page, l'image la plus vue occupe deux
// colonnes et deux rangées, dès qu'au moins deux autres l'encadrent.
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
      <div className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-16 text-center">
        <span className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <ImageOff className="size-7" aria-hidden="true" />
        </span>
        <p className="text-lg font-medium text-foreground">
          {t("images.empty")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("images.emptyHint")}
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
  const firstNumber = (page - 1) * IMAGES_PER_PAGE + 1;
  const hasFeatured = page === 1 && images.length >= 3;

  return (
    <div className="flex flex-col gap-6">
      {pagination}
      <ul
        role="list"
        aria-label={t("images.listLabel", { title })}
        className="grid grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {images.map((image, index) => {
          const featured = hasFeatured && index === 0;

          return (
            <li
              key={image.id}
              className={cn(featured && "sm:col-span-2 sm:row-span-2")}
            >
              <ImageCard
                image={image}
                title={title}
                number={firstNumber + index}
                featured={featured}
                onView={onViewImage}
              />
            </li>
          );
        })}
      </ul>
      {pagination}
    </div>
  );
}
