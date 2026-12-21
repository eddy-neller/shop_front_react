// Auteur en bref (pseudo seul). `null` une fois son compte supprimé ;
// `username` absent tant que son profil n'est pas arrivé dans le service.
export interface ForumMember {
  userAccountId: string;
  username?: string | null;
}

// Auteur sous un message : son profil public et son nombre de messages. Ni
// avatar ni rôles, que service_community ne connaît pas.
export interface ForumPostAuthor extends ForumMember {
  quote?: string | null;
  signature?: string | null;
  userbarUrl?: string | null;
  nbPost?: number | null;
}

// Dernier message d'une catégorie et de ses sous-catégories.
export interface ForumCategoryLastPost {
  id: string;
  topicId: string;
  topicTitle: string;
  createdAt: string;
  member?: ForumMember | null;
}

// Sous-catégorie, comme la renvoie la liste (les thèmes d'en_develop).
export interface ForumSubcategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  position: number;
  nbTopic: number;
  nbPost: number;
  lastPost?: ForumCategoryLastPost | null;
}

// Catégorie : une racine ou une sous-catégorie d'une racine (deux niveaux).
// Les compteurs `nbTopic`/`nbPost` sont ceux de la catégorie seule ;
// `nbTopicTotal`/`nbPostTotal` et `lastPost` comptent ses sous-catégories.
export interface ForumCategory {
  id: string;
  parentId?: string | null;
  name: string;
  slug: string;
  description?: string | null;
  position: number;
  nbTopic: number;
  nbPost: number;
  nbTopicTotal: number;
  nbPostTotal: number;
  lastPost?: ForumCategoryLastPost | null;
  children: ForumSubcategory[];
  createdAt: string;
  updatedAt: string;
}

export interface ForumTopicLastPost {
  id: string;
  createdAt: string;
  member?: ForumMember | null;
}

export interface ForumInitialPost {
  id: string;
  content: string;
  member?: ForumPostAuthor | null;
  createdAt: string;
  updatedAt: string;
}

export interface ForumTopic {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  pinned: boolean;
  closed: boolean;
  // Messages du sujet, message initial compris.
  nbPost: number;
  nbView: number;
  member?: ForumMember | null;
  lastPost?: ForumTopicLastPost | null;
  // Avec le seul sujet, absent des listes.
  initialPost?: ForumInitialPost | null;
  createdAt: string;
  updatedAt: string;
}

export interface ForumPost {
  id: string;
  topicId: string;
  content: string;
  // Le message qui ouvre le sujet : il ne se supprime pas.
  initial: boolean;
  member?: ForumPostAuthor | null;
  createdAt: string;
  updatedAt: string;
}

export interface ForumTopicCreatePayload {
  categoryId: string;
  title: string;
  content: string;
}

// Un champ absent ne change rien ; `content` est le message initial.
export interface ForumTopicUpdatePayload {
  title?: string;
  content?: string;
}

export interface ForumTopicMovePayload {
  categoryId: string;
}

export type ForumTopicModerationAction = "open" | "close" | "pin" | "unpin";

export interface ForumTopicModerationPayload {
  action: ForumTopicModerationAction;
  topics: string[];
}

export interface ForumPostCreatePayload {
  topicId: string;
  content: string;
}

export interface ForumPostUpdatePayload {
  content: string;
}

export interface ForumTopicListParams {
  category: string;
  page: number;
  itemsPerPage: number;
}

export interface ForumPostListParams {
  topic: string;
  page: number;
  itemsPerPage: number;
}
