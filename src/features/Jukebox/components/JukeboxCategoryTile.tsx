import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import Vinyl from "@/features/Jukebox/components/Vinyl";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";
import { coverStyle } from "@/features/Jukebox/utils/cover";
import { categoryLink } from "@/lib/utils/categoryLink";
import { cn } from "@/lib/utils";

interface JukeboxCategoryTileProps {
  readonly category: JukeboxCategorySummary;
  readonly compact?: boolean;
}

// Pochette d'une catégorie : un dégradé à sa couleur, d'où dépasse un vinyle
// qui tourne au survol.
export default function JukeboxCategoryTile({
  category,
  compact = false,
}: JukeboxCategoryTileProps) {
  const { t } = useTranslation("jukebox");

  return (
    <Link
      to={categoryLink(category.id)}
      style={coverStyle(category.id)}
      className="group relative isolate block aspect-square overflow-hidden rounded-2xl shadow-sm ring-1 ring-border transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hover:translate-y-0"
    >
      <Vinyl
        seed={category.id}
        className="absolute -top-[16%] -right-[16%] -z-10 w-[78%] transition-transform duration-500 group-hover:animate-vinyl group-hover:motion-reduce:animate-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/20 to-white/10"
      />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 text-white",
          compact ? "p-3" : "p-4 sm:p-5"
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
            {t("category.songCount", { count: category.nbSongTotal })}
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
