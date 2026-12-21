import { Eye, Flame, Maximize2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatFileSize } from "@/lib/utils/helper";
import { resolveStaticUrl } from "@/lib/utils/url";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/features/Gallery/types/gallery";

interface ImageCardProps {
  readonly image: GalleryImage;
  // Intitulé et rang de l'image, pour la nommer : l'API ne lui donne pas de nom.
  readonly title: string;
  readonly number: number;
  // Image mise en avant : la plus vue, en grand.
  readonly featured?: boolean;
  onView: (id: string) => void;
}

// En attendant une visionneuse, l'image s'ouvre en taille réelle dans un
// nouvel onglet ; l'ouverture compte une vue. Ses informations apparaissent au
// survol (toujours sur un écran tactile, et sur l'image mise en avant).
export default function ImageCard({
  image,
  title,
  number,
  featured = false,
  onView,
}: ImageCardProps) {
  const { t } = useTranslation("gallery");
  const src = resolveStaticUrl(image.imageUrl);

  // Le lien couvre la tuile ; les informations, posées dessus, restent hors de
  // son nom pour être lues à part.
  return (
    <figure
      className={cn(
        "group relative isolate m-0 aspect-4/3 h-full w-full overflow-hidden rounded-2xl bg-muted shadow-sm ring-1 ring-border transition-shadow duration-300 hover:shadow-xl has-focus-visible:outline-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
        // Sur trois colonnes, les rangées suivent les images voisines.
        featured && "lg:aspect-auto"
      )}
    >
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onView(image.id)}
        aria-label={t("images.open", { title, number })}
        className="absolute inset-0 -z-10 outline-none"
      >
        <img
          src={src}
          alt={t("images.alt", { title, number })}
          width={image.width}
          height={image.height}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </a>

      {featured && (
        <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
          <Flame className="size-3.5 text-amber-400" aria-hidden="true" />
          {t("images.mostViewed")}
        </span>
      )}
      <Maximize2
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 size-8 rounded-full bg-black/40 p-2 text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-has-focus-visible:opacity-100"
      />

      <figcaption
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black/75 via-black/30 to-transparent px-4 pt-10 pb-3 text-xs text-white/90 transition-opacity duration-300",
          !featured &&
            "opacity-0 group-hover:opacity-100 group-has-focus-visible:opacity-100 pointer-coarse:opacity-100"
        )}
      >
        <span>
          {t("images.size", {
            width: image.width,
            height: image.height,
            weight: formatFileSize(image.weight),
          })}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-white">
          <Eye className="size-3.5" aria-hidden="true" />
          <span aria-hidden="true">{image.nbView}</span>
          <span className="sr-only">
            {t("images.views", { count: image.nbView })}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
