import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";
import { categoryLink } from "@/features/Gallery/utils/categoryLink";
import { cn } from "@/lib/utils";

interface GalleryCategoryNavProps {
  readonly categories: readonly GalleryCategorySummary[];
  // Catégorie racine ouverte (celle de la catégorie choisie), ou null sur
  // l'accueil de la galerie.
  readonly activeId: string | null;
}

const pillClassName = (active: boolean) =>
  cn(
    "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
  );

// Catégories racines en pastilles, précédées d'un retour à l'accueil.
export default function GalleryCategoryNav({
  categories,
  activeId,
}: GalleryCategoryNavProps) {
  const { t } = useTranslation("gallery");

  return (
    <nav aria-label={t("nav.label")} className="-mx-4 px-4">
      {/* `relative` : les textes sr-only, en position absolue, restent dans la
          liste défilante au lieu d'élargir la page. */}
      <ul
        role="list"
        className="relative flex gap-2 overflow-x-auto py-1 [scrollbar-width:none]"
      >
        <li className="shrink-0">
          <Link
            to="."
            aria-current={activeId === null ? "page" : undefined}
            className={pillClassName(activeId === null)}
          >
            {t("nav.all")}
          </Link>
        </li>
        {categories.map((category) => {
          const active = category.id === activeId;

          return (
            <li key={category.id} className="shrink-0">
              <Link
                to={categoryLink(category.id)}
                aria-current={active ? "page" : undefined}
                className={pillClassName(active)}
              >
                {/* Espaces explicites : sans eux, le nom accessible colle les
                    mots (« Manga53 images »). */}
                {category.title}{" "}
                <span
                  aria-hidden="true"
                  className="text-xs tabular-nums opacity-60"
                >
                  {category.nbImageTotal}
                </span>{" "}
                <span className="sr-only">
                  {t("category.imageCount", { count: category.nbImageTotal })}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
