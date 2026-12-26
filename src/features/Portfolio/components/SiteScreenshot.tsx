import { ImageOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { resolveStaticUrl } from "@/lib/utils/url";

interface SiteScreenshotProps {
  readonly imageUrl: string | null;
  // Texte alternatif ; vide quand le titre du site est déjà lu à côté.
  readonly alt: string;
  // Image entière, jamais agrandie (la fiche), au lieu d'être recadrée en 4/3.
  readonly whole?: boolean;
  readonly className?: string;
}

// Capture d'écran d'un site, recadrée en 4/3 pour aligner les vignettes, ou un
// cadre neutre sans capture.
export default function SiteScreenshot({
  imageUrl,
  alt,
  whole = false,
  className,
}: SiteScreenshotProps) {
  const { t } = useTranslation("portfolio");
  const src = resolveStaticUrl(imageUrl ?? undefined);
  const frame = cn(
    "w-full overflow-hidden rounded-md border bg-muted",
    // Sans capture, la fiche n'a rien à aligner : un bandeau bas suffit, pour
    // ne pas repousser le texte hors de l'écran.
    whole ? "py-8" : "aspect-4/3",
    className
  );

  if (!src) {
    return (
      <div
        className={cn(
          frame,
          "flex flex-col items-center justify-center gap-2 text-muted-foreground"
        )}
      >
        <ImageOff className="h-8 w-8" aria-hidden="true" />
        <span className="text-sm">{t("card.noImage")}</span>
      </div>
    );
  }

  if (whole) {
    return (
      <img
        src={src}
        alt={alt}
        className={cn("mx-auto h-auto max-w-full rounded-md border", className)}
      />
    );
  }

  return (
    <div className={frame}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}
