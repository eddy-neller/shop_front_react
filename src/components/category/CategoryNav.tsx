import { Link } from "react-router";
import { categoryLink } from "@/lib/utils/categoryLink";
import { cn } from "@/lib/utils";

export interface CategoryNavItem {
  readonly id: string;
  readonly title: string;
  // Nombre d'éléments de la branche, affiché à côté du titre.
  readonly count: number;
  // Le même nombre en toutes lettres (« 53 images »), pour le nom du lien.
  readonly countLabel: string;
}

interface CategoryNavProps {
  // Nom de la navigation.
  readonly label: string;
  // Intitulé du retour à l'accueil du module.
  readonly allLabel: string;
  readonly items: readonly CategoryNavItem[];
  // Catégorie racine ouverte (celle de la catégorie choisie), ou null sur
  // l'accueil du module.
  readonly activeId: string | null;
}

const pillClassName = (active: boolean) =>
  cn(
    "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
  );

// Catégories racines d'un module (Gallery, Jukebox) en pastilles, précédées
// d'un retour à l'accueil.
export default function CategoryNav({
  label,
  allLabel,
  items,
  activeId,
}: CategoryNavProps) {
  return (
    <nav aria-label={label} className="-mx-4 px-4">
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
            {allLabel}
          </Link>
        </li>
        {items.map((item) => {
          const active = item.id === activeId;

          return (
            <li key={item.id} className="shrink-0">
              <Link
                to={categoryLink(item.id)}
                aria-current={active ? "page" : undefined}
                className={pillClassName(active)}
              >
                {/* Espaces explicites : sans eux, le nom accessible colle les
                    mots (« Manga53 images »). */}
                {item.title}{" "}
                <span
                  aria-hidden="true"
                  className="text-xs tabular-nums opacity-60"
                >
                  {item.count}
                </span>{" "}
                <span className="sr-only">{item.countLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
