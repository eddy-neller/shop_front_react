import { useEffect, useRef } from "react";
import { Link, useNavigationType, useSearchParams } from "react-router";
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
    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
  );

// Catégories racines d'un module (Gallery, Jukebox) en pastilles, précédées
// d'un retour à l'accueil. Elles passent à la ligne pour rester toutes visibles.
// Ouverte depuis une tuile du bas de la page, une catégorie s'afficherait
// au-dessus de l'écran : le bas de la barre, juste avant elle, y revient.
export default function CategoryNav({
  label,
  allLabel,
  items,
  activeId,
}: CategoryNavProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const categoryId = useSearchParams()[0].get("cat");
  const previousCategoryIdRef = useRef(categoryId);
  const navigationType = useNavigationType();

  useEffect(() => {
    const isSameCategory = previousCategoryIdRef.current === categoryId;
    previousCategoryIdRef.current = categoryId;

    // Avec Précédent / Suivant (POP), le navigateur rend lui-même la position.
    if (isSameCategory || navigationType === "POP") return;

    // « nearest » : aucun mouvement quand il est déjà à l'écran.
    endRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [categoryId, navigationType]);

  return (
    <nav aria-label={label}>
      <ul role="list" className="flex flex-wrap gap-2">
        <li>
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
            <li key={item.id}>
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
      {/* Bas de la barre plutôt que son haut : sur un téléphone, les pastilles
          du jukebox remplissent l'écran. La marge garde les dernières. Un pixel
          de haut : Chromium ne défile pas vers un élément sans hauteur. */}
      <div
        ref={endRef}
        aria-hidden="true"
        className="-mt-px h-px scroll-mt-44"
      />
    </nav>
  );
}
