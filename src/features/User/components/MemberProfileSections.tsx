import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import UserUserbar from "@/features/User/components/UserUserbar";
import type { CommunityMember } from "@/features/User/types/member";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";
import { cn } from "@/lib/utils";

interface ProfileRowProps {
  label: string;
  children: ReactNode;
}

const ProfileRow = ({ label, children }: ProfileRowProps) => (
  <div>
    <span className="font-semibold">{label}</span> {children}
  </div>
);

// Coupe les mots trop longs et les lettres répétées, comme pour le pseudo.
const formatText = (value: string | null) => coupeMot(supRepLettre(value), 15);

interface MemberSectionProps {
  member: CommunityMember;
  // La première section d'une fiche n'a pas de filet au-dessus.
  isFirst?: boolean;
}

// Ville, passions, travail et site web du profil communautaire.
export const MemberAboutSection = ({ member, isFirst }: MemberSectionProps) => {
  const { t } = useTranslation("user");

  return (
    <div className={cn("space-y-2", !isFirst && "pt-2 border-t")}>
      <ProfileRow label={t("profileCard.city")}>
        {formatText(member.city)}
      </ProfileRow>
      <ProfileRow label={t("profileCard.hobbies")}>
        {formatText(member.hobbies)}
      </ProfileRow>
      <ProfileRow label={t("profileCard.job")}>
        {formatText(member.job)}
      </ProfileRow>
      <ProfileRow label={t("profileCard.website")}>
        {member.website && (
          <a
            href={member.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline break-all"
          >
            {member.website}
          </a>
        )}
      </ProfileRow>
    </div>
  );
};

interface MemberSignatureSectionProps extends MemberSectionProps {
  username: string;
  // Sous la userbar : le lien pour la changer, sur la fiche privée.
  children?: ReactNode;
}

// Citation, signature et userbar du profil communautaire.
export const MemberSignatureSection = ({
  member,
  username,
  isFirst,
  children,
}: MemberSignatureSectionProps) => {
  const { t } = useTranslation("user");

  return (
    <div className={cn("space-y-2", !isFirst && "pt-2 border-t")}>
      <ProfileRow label={t("profileCard.quote")}>
        {formatText(member.quote)}
      </ProfileRow>
      <ProfileRow label={t("profileCard.signature")}>
        {formatText(member.signature)}
      </ProfileRow>
      <UserUserbar userbarUrl={member.userbarUrl} username={username} />
      {children}
    </div>
  );
};
