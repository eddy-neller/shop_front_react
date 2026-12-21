import { Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { coupeMot, formatDate, supRepLettre } from "@/lib/utils/helper";
import type { User } from "@/features/User/types/user";
import type { CommunityMember } from "@/features/User/types/member";
import UserAvatar from "@/features/User/components/UserAvatar";
import UserRole from "@/features/User/components/UserRole";
import ProfileCardFrame from "@/features/User/components/ProfileCardFrame";
import {
  MemberAboutSection,
  MemberSignatureSection,
} from "@/features/User/components/MemberProfileSections";

interface UserProfileCardProps {
  user: User;
  // Profil public tenu par service_community ; absent tant qu'il n'est pas
  // chargé ou si le compte n'y est pas encore provisionné.
  member?: CommunityMember;
}

export default function UserProfileCard({
  user,
  member,
}: UserProfileCardProps) {
  const { t, i18n } = useTranslation("user");
  const dateLocale = i18n.language.startsWith("fr") ? "fr-FR" : "en-US";

  const formattedUser = {
    username: coupeMot(supRepLettre(user.username), 15),
  };

  return (
    <ProfileCardFrame
      username={formattedUser.username}
      aside={
        <>
          <UserAvatar
            avatarUrl={user.avatarUrl}
            username={formattedUser.username}
          />
          <UserRole roles={user.roles} />
        </>
      }
    >
      <div className="flex items-center gap-2">
        <Mail className="h-4 w-4 text-muted-foreground" />
        <span className="font-semibold">{t("profileCard.email")}</span>
        <a
          href={`mailto:${user.email}`}
          className="text-primary hover:underline"
        >
          {user.email}
        </a>
      </div>
      {member && <MemberAboutSection member={member} />}
      <div className="space-y-2 pt-2 border-t">
        <div>
          <span className="font-semibold">{t("profileCard.registered")}</span>{" "}
          {formatDate(user.createdAt, dateLocale, true)}
        </div>
        <div>
          <span className="font-semibold">{t("profileCard.lastVisit")}</span>{" "}
          {formatDate(user.lastVisit, dateLocale, true)}
        </div>
      </div>
      <div className="space-y-2 pt-2 border-t">
        <div>
          <span className="font-semibold">{t("profileCard.logins")}</span>{" "}
          {user.nbLogin}
        </div>
      </div>
      {member && (
        <MemberSignatureSection
          member={member}
          username={formattedUser.username}
        />
      )}
    </ProfileCardFrame>
  );
}
