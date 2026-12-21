import { Link } from "react-router";
import { ImageUp, Mail, Signature, UserPen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { coupeMot, formatDate, supRepLettre } from "@/lib/utils/helper";
import type { User } from "@/features/User/types/user";
import type { CommunityMember } from "@/features/User/types/member";
import UserAvatar from "@/features/User/components/UserAvatar";
import UserRole from "@/features/User/components/UserRole";
import ProfileCardFrame from "@/features/User/components/ProfileCardFrame";
import EditProfileForm from "@/features/User/components/EditProfileForm";
import {
  MemberAboutSection,
  MemberSignatureSection,
} from "@/features/User/components/MemberProfileSections";
import {
  MemberAboutFields,
  MemberSignatureFields,
} from "@/features/User/components/MemberProfileFields";

interface UserProfileCardProps {
  user: User;
  // Profil public tenu par service_community ; absent tant qu'il n'est pas
  // chargé ou si le compte n'y est pas encore provisionné.
  member?: CommunityMember;
  // Mode édition, tenu par la page (`?edit` dans l'URL).
  isEditing?: boolean;
  onEdit?: () => void;
  onEditEnd?: () => void;
}

export default function UserProfileCard({
  user,
  member,
  isEditing = false,
  onEdit,
  onEditEnd,
}: UserProfileCardProps) {
  const { t, i18n } = useTranslation("user");
  const dateLocale = i18n.language.startsWith("fr") ? "fr-FR" : "en-US";

  const formattedUser = {
    username: coupeMot(supRepLettre(user.username), 15),
  };

  // Sans profil communautaire, il n'y a rien à modifier.
  const editing = isEditing && member && onEditEnd;

  const content = (
    <>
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
      {member &&
        (editing ? (
          <MemberAboutFields />
        ) : (
          <MemberAboutSection member={member} />
        ))}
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
      {member &&
        (editing ? (
          <MemberSignatureFields />
        ) : (
          <MemberSignatureSection
            member={member}
            username={formattedUser.username}
          >
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link to="/user/userbar">
                <Signature className="h-4 w-4" />
                {t("profileCard.changeUserbar")}
              </Link>
            </Button>
          </MemberSignatureSection>
        ))}
    </>
  );

  return (
    <ProfileCardFrame
      username={formattedUser.username}
      action={
        member &&
        onEdit &&
        !editing && (
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={onEdit}
          >
            <UserPen className="h-4 w-4" />
            {t("profileCard.edit")}
          </Button>
        )
      }
      aside={
        <>
          <UserAvatar
            avatarUrl={user.avatarUrl}
            username={formattedUser.username}
          />
          <UserRole roles={user.roles} />
          {/* Masqué en édition : quitter la fiche perdrait la saisie. */}
          {!editing && (
            <Button asChild variant="outline" size="sm" className="mt-3 gap-2">
              <Link to="/user/avatar">
                <ImageUp className="h-4 w-4" />
                {t("profileCard.changeAvatar")}
              </Link>
            </Button>
          )}
        </>
      }
    >
      {editing ? (
        <EditProfileForm member={member} onDone={onEditEnd}>
          {content}
        </EditProfileForm>
      ) : (
        content
      )}
    </ProfileCardFrame>
  );
}
