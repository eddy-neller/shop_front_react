import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import type { ForumMember } from "@/features/Forum/types/forum";
import { forumMemberName } from "@/features/Forum/utils/memberName";

interface MemberLinkProps {
  readonly member: ForumMember | null | undefined;
  readonly className?: string;
}

// Le pseudo d'un auteur, vers son profil public ; sans lien une fois son
// compte supprimé.
export default function MemberLink({ member, className }: MemberLinkProps) {
  const { t } = useTranslation("forum");
  const name = forumMemberName(member, t);

  if (!member) return <span className={className}>{name}</span>;

  return (
    <Link
      to={`/public-profile/${member.userAccountId}`}
      className={className ?? "text-primary hover:underline"}
    >
      {name}
    </Link>
  );
}
