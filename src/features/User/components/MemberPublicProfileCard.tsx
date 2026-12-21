import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import UserAvatar from "@/features/User/components/UserAvatar";
import ProfileCardFrame from "@/features/User/components/ProfileCardFrame";
import {
  MemberAboutSection,
  MemberSignatureSection,
} from "@/features/User/components/MemberProfileSections";
import type { CommunityMember } from "@/features/User/types/member";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

interface MemberPublicProfileCardProps {
  member: CommunityMember;
  // Actions du lecteur connecté envers ce membre (ajout en contact…).
  action?: ReactNode;
}

// Profil visible de tous. service_community ne connaît ni l'avatar ni les
// rôles, et identity ne les donne qu'à l'administrateur : l'avatar montre les
// initiales, comme sous les commentaires.
export default function MemberPublicProfileCard({
  member,
  action,
}: MemberPublicProfileCardProps) {
  const { t } = useTranslation("user");
  const username = member.username
    ? coupeMot(supRepLettre(member.username), 15)
    : t("publicProfile.anonymous");

  return (
    <ProfileCardFrame
      username={username}
      action={action}
      aside={<UserAvatar username={username} />}
    >
      <MemberAboutSection member={member} isFirst />
      <MemberSignatureSection member={member} username={username} />
    </ProfileCardFrame>
  );
}
