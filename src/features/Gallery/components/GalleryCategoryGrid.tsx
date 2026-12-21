import GalleryCategoryTile from "@/features/Gallery/components/GalleryCategoryTile";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";
import { tileGridClassName } from "@/features/Gallery/utils/tileGrid";

interface GalleryCategoryGridProps {
  readonly categories: readonly GalleryCategorySummary[];
  // Tuiles plus petites et plus nombreuses par rangée (sous-catégories).
  readonly compact?: boolean;
}

export default function GalleryCategoryGrid({
  categories,
  compact = false,
}: GalleryCategoryGridProps) {
  return (
    <ul role="list" className={tileGridClassName(compact)}>
      {categories.map((category) => (
        <li key={category.id}>
          <GalleryCategoryTile category={category} compact={compact} />
        </li>
      ))}
    </ul>
  );
}
