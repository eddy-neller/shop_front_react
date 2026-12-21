import { Eye } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { GalleryImage } from "@/features/Gallery/types/gallery";
import { formatFileSize } from "@/lib/utils/helper";
import { resolveStaticUrl } from "@/lib/utils/url";

interface ImageCardProps {
  readonly image: GalleryImage;
  // Intitulé et rang de l'image, pour la nommer : l'API ne lui donne pas de nom.
  readonly title: string;
  readonly number: number;
  onView: (id: string) => void;
}

// En attendant une visionneuse, l'image s'ouvre en taille réelle dans un
// nouvel onglet ; l'ouverture compte une vue.
export default function ImageCard({
  image,
  title,
  number,
  onView,
}: ImageCardProps) {
  const { t } = useTranslation("gallery");
  const src = resolveStaticUrl(image.imageUrl);

  return (
    <Card className="h-full gap-0 overflow-hidden py-0">
      <CardContent className="flex-1 p-3">
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onView(image.id)}
          aria-label={t("images.open", { title, number })}
          className="block rounded-md focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <img
            src={src}
            alt={t("images.alt", { title, number })}
            width={image.width}
            height={image.height}
            loading="lazy"
            className="aspect-4/3 w-full rounded-md border bg-muted object-contain"
          />
        </a>
      </CardContent>
      <CardFooter className="justify-between gap-2 border-t px-3 py-2 text-xs [.border-t]:pt-2 text-muted-foreground">
        <span>
          {t("images.size", {
            width: image.width,
            height: image.height,
            weight: formatFileSize(image.weight),
          })}
        </span>
        <span className="inline-flex items-center gap-1">
          <Eye className="size-3.5" aria-hidden="true" />
          <span aria-hidden="true">{image.nbView}</span>
          <span className="sr-only">
            {t("images.views", { count: image.nbView })}
          </span>
        </span>
      </CardFooter>
    </Card>
  );
}
