import { ArrowUpRight, Images } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useCategoryCover } from "@/features/Gallery/hooks/useGallery";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";
import { categoryLink } from "@/features/Gallery/utils/categoryLink";
import { resolveStaticUrl } from "@/lib/utils/url";
import { cn } from "@/lib/utils";

interface GalleryCategoryTileProps {
  readonly category: GalleryCategorySummary;
  readonly compact?: boolean;
}

// Tuile d'une catégorie, illustrée par son image la plus vue. Une catégorie
// sans image propre (ses images sont dans ses sous-catégories) garde un fond
// dégradé.
export default function GalleryCategoryTile({
  category,
  compact = false,
}: GalleryCategoryTileProps) {
  const { t } = useTranslation("gallery");
  const { data: cover } = useCategoryCover(
    category.nbImage > 0 ? category.id : undefined
  );

  return (
    <Link
      to={categoryLink(category.id)}
      className="group relative isolate block aspect-4/3 overflow-hidden rounded-2xl bg-muted shadow-sm ring-1 ring-border transition-shadow duration-300 hover:shadow-xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {cover ? (
        <img
          src={resolveStaticUrl(cover.imageUrl)}
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 flex items-center justify-center bg-linear-to-br from-primary/40 via-primary/15 to-muted"
        >
          <Images
            className={cn("text-primary/70", compact ? "size-8" : "size-14")}
          />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/15 to-transparent"
      />
      <ArrowUpRight
        aria-hidden="true"
        className="absolute top-3 right-3 size-9 rounded-full bg-white/20 p-2 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 text-white",
          compact ? "p-3" : "p-5"
        )}
      >
        <span
          className={cn(
            "block leading-tight font-semibold tracking-tight wrap-break-word",
            compact ? "text-base" : "text-xl"
          )}
        >
          {category.title}
        </span>{" "}
        <span
          className={cn(
            "mt-1 flex flex-wrap gap-x-3 text-white/80",
            compact ? "text-xs" : "text-sm"
          )}
        >
          <span>
            {t("category.imageCount", { count: category.nbImageTotal })}
          </span>{" "}
          {category.nbChildren > 0 && (
            <span>
              {t("category.childCount", { count: category.nbChildren })}
            </span>
          )}
        </span>
      </div>
    </Link>
  );
}
