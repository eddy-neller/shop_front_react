import type { ForumPostAuthor } from "@/features/Forum/types/forum";
import type { CommunityMember } from "@/features/User/types/member";

// Le membre connecté en auteur d'aperçu, d'après son profil communautaire
// (absent tant qu'il n'est pas chargé ou provisionné).
export const viewerAuthor = (
  userAccountId: string,
  member: CommunityMember | undefined
): ForumPostAuthor => ({
  userAccountId,
  username: member?.username ?? null,
  quote: member?.quote ?? null,
  signature: member?.signature ?? null,
  userbarUrl: member?.userbarUrl ?? null,
});
