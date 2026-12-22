import type { BaseCategory } from "@/lib/utils/category-tree";

export interface GalleryCategoryRef {
  id: string;
  title: string;
  slug: string;
}

// Catégorie telle que la liste la renvoie.
export interface GalleryCategorySummary extends BaseCategory {
  slug: string;
  // Absent pour une catégorie racine.
  parentId?: string;
  // 0 pour une catégorie racine.
  level: number;
  // Images rangées directement dans la catégorie.
  nbImage: number;
  // Images de toute la branche, la catégorie comprise.
  nbImageTotal: number;
  // Sous-catégories directes.
  nbChildren: number;
  createdAt: string;
}

// Une catégorie lue seule porte sa description et sa place dans l'arbre.
export interface GalleryCategory extends GalleryCategorySummary {
  description?: string;
  // De la racine au parent.
  ancestors: GalleryCategoryRef[];
  children: GalleryCategoryRef[];
  updatedAt: string;
}

export interface GalleryImage {
  id: string;
  categoryId: string;
  imageUrl: string;
  width: number;
  height: number;
  // Poids du fichier, en octets.
  weight: number;
  nbView: number;
  createdAt: string;
  // Pour l'administrateur seulement.
  userAccountId?: string;
}

export interface GalleryCategoryListParams {
  level?: number;
  parent?: string;
  itemsPerPage: number;
  order: { title: "asc" | "desc" };
}

export interface GalleryImageListParams {
  category: string;
  // Étend la liste à toute la branche sous `category`.
  includeSubcategories?: boolean;
  page: number;
  itemsPerPage: number;
  order: { nbView: "asc" | "desc" };
}
