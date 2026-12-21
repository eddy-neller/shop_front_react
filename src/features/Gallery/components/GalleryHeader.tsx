import { Images } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";

interface GalleryHeaderProps {
  // Catégories racines, pour les chiffres ; absentes tant qu'elles chargent.
  readonly categories?: readonly GalleryCategorySummary[];
}

// En-tête de la galerie : titre, accroche et chiffres clés.
export default function GalleryHeader({ categories }: GalleryHeaderProps) {
  const { t } = useTranslation("gallery");
  // Les racines couvrent tout l'arbre : leurs branches font toute la galerie.
  const imageTotal =
    categories?.reduce((sum, category) => sum + category.nbImageTotal, 0) ?? 0;

  const stats = categories
    ? [
        {
          key: "categories",
          value: categories.length,
          label: t("stats.categories", { count: categories.length }),
        },
        {
          key: "images",
          value: imageTotal,
          label: t("stats.images", { count: imageTotal }),
        },
      ]
    : [];

  return (
    <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <Images className="size-3.5 text-primary" aria-hidden="true" />
          {t("eyebrow")}
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-lg text-pretty text-muted-foreground">
          {t("intro")}
        </p>
      </div>
      {stats.length > 0 && (
        <dl aria-label={t("stats.label")} className="flex gap-3">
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
