import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import CategoryCard from "@/features/Forum/components/Category/CategoryCard";
import CategoryRow from "@/features/Forum/components/Category/CategoryRow";
import type { ForumCategory } from "@/features/Forum/types/forum";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

interface CategoryBoardProps {
  readonly root: ForumCategory;
}

// Une racine et ses forums (ses sous-catégories, les thèmes d'en_develop).
// Une racine sans sous-catégorie est son propre forum.
export default function CategoryBoard({ root }: CategoryBoardProps) {
  const { t } = useTranslation("forum");
  const name = coupeMot(supRepLettre(root.name), 15);

  return (
    <CategoryCard
      title={
        // Coloré comme les liens des forums : la page de la racine montre aussi
        // les sujets posés directement dans la racine.
        <Link
          to={`/forum/category/${root.id}`}
          className="text-primary hover:underline"
        >
          {name}
        </Link>
      }
      label={t("category.label", { name: root.name })}
      description={root.children.length > 0 ? root.description : undefined}
    >
      {root.children.length > 0 ? (
        root.children.map((child) => (
          <CategoryRow key={child.id} category={child} />
        ))
      ) : (
        <CategoryRow category={root} />
      )}
    </CategoryCard>
  );
}
