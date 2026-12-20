// Auteur d'un article. Absent quand son compte a été supprimé ; `username`
// vaut `null` tant que son pseudo n'est pas arrivé dans service_community.
export interface NewsArticleAuthor {
  userAccountId: string;
  username: string | null;
}

export interface NewsArticleSummary {
  id: string;
  title: string;
  slug: string;
  nbComment: number;
  imageUrl?: string | null;
  member?: NewsArticleAuthor | null;
  // Pour l'administrateur et l'auteur seulement.
  published?: boolean | null;
  createdAt: string;
}

export interface NewsArticle extends NewsArticleSummary {
  content: string;
  updatedAt: string;
}

// Auteur d'un commentaire et son profil public, sans avatar ni rôles, que
// service_community ne connaît pas.
export interface NewsCommentAuthor {
  userAccountId: string;
  username: string | null;
  quote: string | null;
  signature: string | null;
  userbarUrl: string | null;
}

export interface NewsComment {
  id: string;
  articleId: string;
  content: string;
  member?: NewsCommentAuthor | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsCommentCreatePayload {
  articleId: string;
  content: string;
}

export interface NewsCommentUpdatePayload {
  content: string;
}

export interface NewsArticleListParams {
  page: number;
  itemsPerPage: number;
  order: { createdAt: "asc" | "desc" };
  published: boolean;
}

export interface NewsCommentListParams {
  article: string;
  page: number;
  itemsPerPage: number;
}
