import type { TFunction } from "i18next";
import type { ForumMember } from "@/features/Forum/types/forum";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

// Nom affiché d'un auteur : « Ancien membre » une fois son compte supprimé,
// « Membre » tant que son pseudo n'est pas arrivé dans le service.
export const forumMemberName = (
  member: ForumMember | null | undefined,
  t: TFunction<"forum">
): string => {
  if (!member) return t("member.unknown");
  if (!member.username) return t("member.anonymous");
  return coupeMot(supRepLettre(member.username), 15);
};

// Vrai quand le texte a été retouché après sa publication.
export const isEdited = (createdAt: string, updatedAt: string): boolean =>
  Date.parse(updatedAt) > Date.parse(createdAt);
