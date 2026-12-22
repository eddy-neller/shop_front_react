import JukeboxCategoryTile from "@/features/Jukebox/components/JukeboxCategoryTile";
import type { JukeboxCategorySummary } from "@/features/Jukebox/types/jukebox";
import { tileGridClassName } from "@/features/Jukebox/utils/tileGrid";

interface JukeboxCategoryGridProps {
  readonly categories: readonly JukeboxCategorySummary[];
  // Pochettes plus petites et plus nombreuses par rangée (sous-catégories).
  readonly compact?: boolean;
}

export default function JukeboxCategoryGrid({
  categories,
  compact = false,
}: JukeboxCategoryGridProps) {
  return (
    <ul role="list" className={tileGridClassName(compact)}>
      {categories.map((category) => (
        <li key={category.id}>
          <JukeboxCategoryTile category={category} compact={compact} />
        </li>
      ))}
    </ul>
  );
}
