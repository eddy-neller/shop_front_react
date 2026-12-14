// Site du portfolio tel que le renvoie la liste `GET /community/sites`.
export interface SiteSummary {
  id: string;
  title: string;
  slug: string;
  nbClic: number;
  imageUrl: string | null;
  createdAt: string;
}

// Détail `GET /community/sites/{id}` : `role` et `description` arrivent dans
// la langue de `Accept-Language` (repli anglais).
export interface Site extends SiteSummary {
  url: string;
  // Jour de réalisation, au format `Y-m-d`.
  date: string;
  role: string;
  technologie: string;
  description: string;
  updatedAt: string;
}

export interface SiteListParams {
  page: number;
  itemsPerPage: number;
  order: {
    date: "asc" | "desc";
  };
}
