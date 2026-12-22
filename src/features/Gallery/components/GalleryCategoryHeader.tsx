import { ChevronRight, FolderTree, Images, Layers } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useCategoryCover } from "@/features/Gallery/hooks/useGallery";
import type { GalleryCategory } from "@/features/Gallery/types/gallery";
import { categoryLink } from "@/features/Gallery/utils/categoryLink";
import { resolveStaticUrl } from "@/lib/utils/url";

interface GalleryCategoryHeaderProps {
  readonly category: GalleryCategory;
}

const Stat = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <li className="inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 text-sm font-medium text-foreground backdrop-blur-sm">
    {icon}
    {children}
  </li>
);

// Présentation de la catégorie choisie : ses parents, son titre, sa
// description et ses chiffres, sur un fond tiré de l'image la plus vue de sa
// branche.
export default function GalleryCategoryHeader({
  category,
}: GalleryCategoryHeaderProps) {
  const { t } = useTranslation("gallery");
  const { data: cover } = useCategoryCover(
    category.nbImageTotal > 0 ? category.id : undefined
  );

  return (
    <header className="relative isolate overflow-hidden rounded-3xl border bg-card p-6 shadow-xs sm:p-10">
      {cover ? (
        <img
          src={resolveStaticUrl(cover.imageUrl)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-10 size-full scale-125 object-cover opacity-25 blur-3xl saturate-150"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-primary/15 blur-3xl"
        />
      )}

      {category.ancestors.length > 0 && (
        <nav aria-label={t("category.trailLabel")} className="mb-3">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            {category.ancestors.map((ancestor) => (
              <li key={ancestor.id} className="inline-flex items-center gap-1">
                <Link
                  to={categoryLink(ancestor.id)}
                  className="rounded-sm hover:text-foreground hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {ancestor.title}
                </Link>
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </li>
            ))}
          </ol>
        </nav>
      )}

      <h2 className="text-3xl font-bold tracking-tight wrap-break-word text-foreground sm:text-4xl">
        {category.title}
      </h2>
      {category.description && (
        <p className="mt-3 max-w-3xl text-pretty text-muted-foreground">
          {category.description}
        </p>
      )}

      <ul role="list" className="mt-6 flex flex-wrap gap-2">
        {/* Une catégorie qui range tout dans ses sous-catégories n'affiche pas
            « 0 image ». */}
        {(category.nbImage > 0 || !category.hasChildren) && (
          <Stat
            icon={<Images className="size-4 text-primary" aria-hidden="true" />}
          >
            {t("category.imageCount", { count: category.nbImage })}
          </Stat>
        )}
        {category.nbChildren > 0 && (
          <Stat
            icon={
              <FolderTree className="size-4 text-primary" aria-hidden="true" />
            }
          >
            {t("category.childCount", { count: category.nbChildren })}
          </Stat>
        )}
        {category.nbImageTotal !== category.nbImage && (
          <Stat
            icon={<Layers className="size-4 text-primary" aria-hidden="true" />}
          >
            {t("category.branchCount", { count: category.nbImageTotal })}
          </Stat>
        )}
      </ul>
    </header>
  );
}
