import type {
  CategoryListParams,
  ProductListParams,
} from "@/features/Shop/types/catalog";
import type { SignatureListParams } from "@/features/Guestbook/types/signature";
import type { SiteListParams } from "@/features/Portfolio/types/site";
import type { PartnerListParams } from "@/features/Partner/types/partner";
import type { SurveyQuestionListParams } from "@/features/Survey/types/survey";
import type { OtherMembersParams } from "@/features/User/types/member";
import type {
  GalleryCategoryListParams,
  GalleryImageListParams,
} from "@/features/Gallery/types/gallery";
import type {
  JukeboxCategoryListParams,
  JukeboxSongListParams,
} from "@/features/Jukebox/types/jukebox";
import type {
  NewsArticleListParams,
  NewsCommentListParams,
} from "@/features/News/types/news";
import type {
  ContactListParams,
  ContactTab,
} from "@/features/Contact/types/contact";
import type {
  ForumPostListParams,
  ForumTopicListParams,
} from "@/features/Forum/types/forum";
import type {
  MessageState,
  ReceivedMessageListParams,
} from "@/features/Mailbox/types/mailbox";

/**
 * Clés de requête centralisées pour TanStack Query
 */

// ===== QUERY KEYS FACTORIES =====

export const userKeys = {
  all: ["user"] as const,
  me: () => [...userKeys.all, "me"] as const,
  detail: (id: string | undefined) => [...userKeys.all, "detail", id] as const,
  others: (id: string) => [...userKeys.all, "others", id] as const,
} as const;

// Profil public tenu par service_community, par compte.
export const memberKeys = {
  all: ["member"] as const,
  me: (userId: string | undefined) =>
    [...memberKeys.all, "me", userId] as const,
  // Profil public d'un membre : le même pour tous les lecteurs.
  detail: (userAccountId: string | undefined) =>
    [...memberKeys.all, "detail", userAccountId] as const,
  // L'annuaire, propre à chaque lecteur : il en est exclu.
  others: (userId: string | undefined, params: OtherMembersParams) =>
    [...memberKeys.all, "others", userId, params] as const,
} as const;

export const shopKeys = {
  all: ["shop"] as const,
  products: (params: ProductListParams) =>
    [...shopKeys.all, "products", params] as const,
  product: (id: string | undefined) =>
    [...shopKeys.all, "product", id] as const,
  categories: (params: CategoryListParams) =>
    [...shopKeys.all, "categories", params] as const,
  category: (id: string | undefined) =>
    [...shopKeys.all, "category", id] as const,
  addresses: (userId: string | undefined) =>
    [...shopKeys.all, "addresses", userId] as const,
  address: (userId: string | undefined, id: string | undefined) =>
    [...shopKeys.all, "address", userId, id] as const,
} as const;

export const cartKeys = {
  all: ["shop", "cart"] as const,
  mine: (userId: string | undefined) =>
    [...cartKeys.all, "mine", userId] as const,
} as const;

export const guestbookKeys = {
  all: ["guestbook"] as const,
  signatures: (params: SignatureListParams) =>
    [...guestbookKeys.all, "signatures", params] as const,
} as const;

export const portfolioKeys = {
  all: ["portfolio"] as const,
  sites: (params: SiteListParams) =>
    [...portfolioKeys.all, "sites", params] as const,
  site: (id: string | undefined) => [...portfolioKeys.all, "site", id] as const,
} as const;

export const partnerKeys = {
  all: ["partner"] as const,
  viewer: (userId: string | undefined) =>
    [...partnerKeys.all, "viewer", userId ?? null] as const,
  partners: (userId: string | undefined, params: PartnerListParams) =>
    [...partnerKeys.viewer(userId), "list", params] as const,
  partner: (userId: string | undefined, id: string | undefined) =>
    [...partnerKeys.viewer(userId), "detail", id] as const,
} as const;

// L'administrateur voit aussi les questions non publiées : clés par compte.
export const surveyKeys = {
  all: ["survey"] as const,
  viewer: (userId: string | undefined) =>
    [...surveyKeys.all, "viewer", userId ?? null] as const,
  questions: (userId: string | undefined, params: SurveyQuestionListParams) =>
    [...surveyKeys.viewer(userId), "questions", params] as const,
  question: (userId: string | undefined, id: string | undefined) =>
    [...surveyKeys.viewer(userId), "question", id] as const,
} as const;

// Indexées sur le lecteur : l'administrateur reçoit l'auteur de chaque image.
export const galleryKeys = {
  all: ["gallery"] as const,
  viewer: (userId: string | undefined) =>
    [...galleryKeys.all, "viewer", userId ?? null] as const,
  categories: (userId: string | undefined, params: GalleryCategoryListParams) =>
    [...galleryKeys.viewer(userId), "categories", params] as const,
  category: (userId: string | undefined, id: string | undefined) =>
    [...galleryKeys.viewer(userId), "category", id] as const,
  // Préfixe de toutes les listes d'images du lecteur, couvertures comprises.
  imageLists: (userId: string | undefined) =>
    [...galleryKeys.viewer(userId), "images"] as const,
  images: (
    userId: string | undefined,
    params: GalleryImageListParams | undefined
  ) => [...galleryKeys.imageLists(userId), params ?? null] as const,
} as const;

// Indexées sur le lecteur : l'administrateur reçoit l'auteur de chaque morceau.
export const jukeboxKeys = {
  all: ["jukebox"] as const,
  viewer: (userId: string | undefined) =>
    [...jukeboxKeys.all, "viewer", userId ?? null] as const,
  categories: (userId: string | undefined, params: JukeboxCategoryListParams) =>
    [...jukeboxKeys.viewer(userId), "categories", params] as const,
  category: (userId: string | undefined, id: string | undefined) =>
    [...jukeboxKeys.viewer(userId), "category", id] as const,
  // Toutes les pages de morceaux chargées, quelle que soit leur catégorie.
  songLists: (userId: string | undefined) =>
    [...jukeboxKeys.viewer(userId), "songs"] as const,
  songs: (
    userId: string | undefined,
    params: JukeboxSongListParams | undefined
  ) => [...jukeboxKeys.songLists(userId), params ?? null] as const,
} as const;

// Carnet de contacts du membre connecté.
export const contactKeys = {
  all: ["contact"] as const,
  mine: (userId: string | undefined) =>
    [...contactKeys.all, "mine", userId ?? null] as const,
  list: (
    userId: string | undefined,
    tab: ContactTab,
    params: ContactListParams
  ) => [...contactKeys.mine(userId), "list", tab, params] as const,
  receivedCount: (userId: string | undefined) =>
    [...contactKeys.mine(userId), "received-count"] as const,
} as const;

// Forum : le même pour tous les lecteurs, l'API ne distingue que les droits
// d'écriture.
export const forumKeys = {
  all: ["forum"] as const,
  categories: () => [...forumKeys.all, "categories"] as const,
  // Préfixe de toutes les listes de sujets chargées.
  topicLists: () => [...forumKeys.all, "topics"] as const,
  topics: (params: ForumTopicListParams) =>
    [...forumKeys.topicLists(), params] as const,
  topic: (id: string | undefined) => [...forumKeys.all, "topic", id] as const,
  posts: (params: ForumPostListParams) =>
    [...forumKeys.all, "posts", params] as const,
  post: (id: string | undefined) => [...forumKeys.all, "post", id] as const,
} as const;

// Messagerie du membre connecté.
export const mailboxKeys = {
  all: ["mailbox"] as const,
  mine: (userId: string | undefined) =>
    [...mailboxKeys.all, "mine", userId ?? null] as const,
  received: (userId: string | undefined, params: ReceivedMessageListParams) =>
    [...mailboxKeys.mine(userId), "received", params] as const,
  message: (userId: string | undefined, id: string | undefined) =>
    [...mailboxKeys.mine(userId), "message", id] as const,
  count: (userId: string | undefined, state: MessageState | undefined) =>
    [...mailboxKeys.mine(userId), "count", state ?? null] as const,
} as const;

// Indexées sur le lecteur : l'auteur et l'administrateur voient les articles en
// attente, leur statut et leurs traductions.
export const newsKeys = {
  all: ["news"] as const,
  viewer: (userId: string | undefined) =>
    [...newsKeys.all, "viewer", userId ?? null] as const,
  articles: (userId: string | undefined, params: NewsArticleListParams) =>
    [...newsKeys.viewer(userId), "articles", params] as const,
  article: (userId: string | undefined, id: string | undefined) =>
    [...newsKeys.viewer(userId), "article", id] as const,
  comments: (userId: string | undefined, params: NewsCommentListParams) =>
    [...newsKeys.viewer(userId), "comments", params] as const,
  comment: (userId: string | undefined, id: string | undefined) =>
    [...newsKeys.viewer(userId), "comment", id] as const,
} as const;
