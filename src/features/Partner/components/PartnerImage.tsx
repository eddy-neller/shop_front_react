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
  return (
    <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border bg-muted">
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      ) : (
        <span
          aria-hidden={alt === "" ? true : undefined}
          className="flex flex-col items-center gap-2 text-sm text-muted-foreground"
        >
          <ImageOff aria-hidden="true" />
          {t("card.noImage")}
        </span>
      )}
    </div>
  );
}
