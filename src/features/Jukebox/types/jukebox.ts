import type { BaseCategory } from "@/lib/utils/category-tree";

export interface JukeboxCategoryRef {
  id: string;
  title: string;
  slug: string;
}

// Catégorie telle que la liste la renvoie.
export interface JukeboxCategorySummary extends BaseCategory {
  slug: string;
  // Absent pour une catégorie racine.
  parentId?: string;
  // 0 pour une catégorie racine.
  level: number;
  // Morceaux rangés directement dans la catégorie.
  nbSong: number;
  // Morceaux de toute la branche, la catégorie comprise.
  nbSongTotal: number;
  // Sous-catégories directes.
  nbChildren: number;
  createdAt: string;
}

// Une catégorie lue seule porte sa description et sa place dans l'arbre.
export interface JukeboxCategory extends JukeboxCategorySummary {
  description?: string;
  // De la racine au parent.
  ancestors: JukeboxCategoryRef[];
  children: JukeboxCategoryRef[];
  updatedAt: string;
}

export interface JukeboxSong {
  id: string;
  categoryId: string;
  title: string;
  songUrl: string;
  // « MM:SS » ; les minutes ne s'arrêtent pas à 59.
  duration: string;
  msDuration: number;
  // Poids du fichier, en octets.
  weight: number;
  nbListen: number;
  createdAt: string;
  // Pour l'administrateur seulement.
  userAccountId?: string;
}

export interface JukeboxCategoryListParams {
  level?: number;
  parent?: string;
  itemsPerPage: number;
  order: { title: "asc" | "desc" };
}

export interface JukeboxSongListParams {
  category: string;
  page: number;
  itemsPerPage: number;
  order: { nbListen: "asc" | "desc" };
}
