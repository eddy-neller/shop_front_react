import { User as UserIcon, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { coupeMot, formatDate, supRepLettre } from "@/lib/utils/helper";
import type { User } from "@/features/User/types/user";
import type { CommunityMember } from "@/features/User/types/member";
import UserAvatar from "@/features/User/components/UserAvatar";
import UserRole from "@/features/User/components/UserRole";
import UserUserbar from "@/features/User/components/UserUserbar";
import { useTranslation } from "react-i18next";

interface UserProfileCardProps {
  user: User;
  // Profil public tenu par service_community ; absent tant qu'il n'est pas
  // chargé ou si le compte n'y est pas encore provisionné.
  member?: CommunityMember;
}

interface ProfileRowProps {
  label: string;
  children: React.ReactNode;
}

const ProfileRow = ({ label, children }: ProfileRowProps) => (
  <div>
    <span className="font-semibold">{label}</span> {children}
  </div>
);

// Coupe les mots trop longs et les lettres répétées, comme pour le pseudo.
const formatText = (value: string | null) => coupeMot(supRepLettre(value), 15);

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
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserIcon className="h-5 w-5" />
          <span>{formattedUser.username}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Colonne gauche */}
          <div className="md:col-span-1">
            <UserAvatar
              avatarUrl={user.avatarUrl}
              username={formattedUser.username}
            />
            <UserRole roles={user.roles} />
          </div>

          {/* Colonne droite */}
          <div className="md:col-span-2 space-y-4">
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
            {member && (
              <div className="space-y-2 pt-2 border-t">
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
            )}
            <div className="space-y-2 pt-2 border-t">
              <div>
                <span className="font-semibold">
                  {t("profileCard.registered")}
                </span>{" "}
                {formatDate(user.createdAt, dateLocale, true)}
              </div>
              <div>
                <span className="font-semibold">
                  {t("profileCard.lastVisit")}
                </span>{" "}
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
              <div className="space-y-2 pt-2 border-t">
                <ProfileRow label={t("profileCard.quote")}>
                  {formatText(member.quote)}
                </ProfileRow>
                <ProfileRow label={t("profileCard.signature")}>
                  {formatText(member.signature)}
                </ProfileRow>
                <UserUserbar
                  userbarUrl={member.userbarUrl}
                  username={formattedUser.username}
                />
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
