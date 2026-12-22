import { useId, type ReactNode } from "react";

interface CategorySectionProps {
  readonly title: string;
  // Niveau du titre dans la page : h2 sur l'accueil, h3 sous une catégorie.
  readonly level?: 2 | 3;
  readonly description?: string;
  // À droite du titre : un repère sur le contenu (tri, nombre…).
  readonly aside?: ReactNode;
  readonly children: ReactNode;
}

// Bloc titré d'un module à catégories (Gallery, Jukebox) : son titre (h2 ou
// h3 selon `level`) nomme la région.
export default function CategorySection({
  title,
  level = 3,
  description,
  aside,
  children,
}: CategorySectionProps) {
  const titleId = useId();
  const Heading = level === 2 ? "h2" : "h3";

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <Heading
            id={titleId}
            className="text-xl font-semibold tracking-tight text-foreground"
          >
            {title}
          </Heading>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
