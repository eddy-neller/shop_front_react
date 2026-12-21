import { ImageOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { resolveStaticUrl } from "@/lib/utils/url";

interface PartnerImageProps {
  readonly imageUrl: string | null;
  readonly alt: string;
}

export default function PartnerImage({ imageUrl, alt }: PartnerImageProps) {
  const { t } = useTranslation("partner");
  const src = resolveStaticUrl(imageUrl ?? undefined);
  // Comme les actualités : le cadre est porté par l'image et suit sa taille.
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="mx-auto max-h-[480px] rounded-md border object-contain"
      />
    );
  }
  return (
    <div className="flex aspect-4/3 items-center justify-center rounded-md border bg-muted">
      <span
        aria-hidden={alt === "" ? true : undefined}
        className="flex flex-col items-center gap-2 text-sm text-muted-foreground"
      >
        <ImageOff aria-hidden="true" />
        {t("card.noImage")}
      </span>
    </div>
  );
}
