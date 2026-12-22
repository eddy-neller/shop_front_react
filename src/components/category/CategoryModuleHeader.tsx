import type { ReactNode } from "react";

export interface CategoryModuleStat {
  readonly key: string;
  readonly value: number;
  // Ce que compte le chiffre (« catégories », « images »…).
  readonly label: string;
}

interface CategoryModuleHeaderProps {
  // Icône de la pastille au-dessus du titre.
  readonly icon: ReactNode;
  readonly eyebrow: string;
  readonly title: string;
  readonly intro: string;
  // Nom de la liste des chiffres, pour les lecteurs d'écran.
  readonly statsLabel: string;
  // Vide tant que les chiffres chargent.
  readonly stats: readonly CategoryModuleStat[];
}

// En-tête d'un module à catégories (Gallery, Jukebox) : titre, accroche et
// chiffres clés.
export default function CategoryModuleHeader({
  icon,
  eyebrow,
  title,
  intro,
  statsLabel,
  stats,
}: CategoryModuleHeaderProps) {
  return (
    <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {icon}
          {eyebrow}
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-lg text-pretty text-muted-foreground">
          {intro}
        </p>
      </div>
      {stats.length > 0 && (
        <dl aria-label={statsLabel} className="flex gap-3">
          {stats.map((stat) => (
            <div
              key={stat.key}
              className="flex min-w-28 flex-col-reverse rounded-2xl border bg-card px-5 py-3 shadow-xs"
            >
              <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {stat.label}
              </dt>
              <dd className="text-3xl font-semibold tabular-nums text-foreground">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
