import type {
  ForumCategory,
  ForumSubcategory,
} from "@/features/Forum/types/forum";

export interface ForumCategoryPlace {
  category: ForumCategory | ForumSubcategory;
  // La racine d'une sous-catégorie ; absente pour une racine.
  parent?: ForumCategory;
}

// Une catégorie et sa racine, lues dans l'arbre de la page d'accueil (une
// requête, gardée en cache) plutôt qu'une requête par fil d'Ariane.
export const findCategory = (
  roots: readonly ForumCategory[],
  id: string | undefined
): ForumCategoryPlace | undefined => {
  for (const root of roots) {
    if (root.id === id) return { category: root };
    const child = root.children.find((candidate) => candidate.id === id);
    if (child) return { category: child, parent: root };
  }

  return undefined;
};

// Page d'un sujet qui montre son dernier message.
export const lastPage = (nbPost: number, perPage: number): number =>
  Math.max(1, Math.ceil(nbPost / perPage));

export interface ForumCrumb {
  key: string;
  title: string;
  linkProps?: { to: string };
  active?: boolean;
}

// Fil d'Ariane jusqu'à une catégorie : Forum › racine › sous-catégorie. La
// catégorie est un lien quand une page la suit (sujet, formulaire).
export const forumCrumbs = (
  forumTitle: string,
  place: ForumCategoryPlace | undefined,
  linkCategory: boolean
): ForumCrumb[] => {
  const crumbs: ForumCrumb[] = [
    { key: "forum", title: forumTitle, linkProps: { to: "/forum" } },
  ];

  if (place?.parent) {
    crumbs.push({
      key: `forum-category-${place.parent.id}`,
      title: place.parent.name,
      linkProps: { to: `/forum/category/${place.parent.id}` },
    });
  }
  if (place) {
    crumbs.push({
      key: `forum-category-${place.category.id}`,
      title: place.category.name,
      ...(linkCategory
        ? { linkProps: { to: `/forum/category/${place.category.id}` } }
        : { active: true }),
    });
  }

  return crumbs;
};
