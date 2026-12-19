// Ce que CategoryMenu lit d'une catégorie, quel que soit son module.
export interface BaseCategory {
  id: string;
  title: string;
  hasChildren: boolean;
}
