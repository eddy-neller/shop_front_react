import { Link } from "react-router";
import {
  Crown,
  Shield,
  User as UserIcon,
  CheckCircle2,
  Eye,
  UserPen,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import type { User } from "@/features/User/types/user";
import { Action, SubjectType } from "@/lib/utils/ability";
import { Can } from "@/contexts/AbilityContext";
import { cn } from "@/lib/utils";

interface UserDashboardProps {
  user: User;
}

const Accent = ({ color }: { color: string }) => (
  <div
    className="rounded-l-lg"
    style={{
      width: "6px",
      alignSelf: "stretch",
      background: color,
    }}
  />
);

interface RoleSectionProps {
  accent: string;
  icon: React.ReactNode;
  // Fond et couleur de la pastille d'icône (ex. "bg-blue-100 text-blue-600").
  iconClassName: string;
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const RoleSection = ({
  accent,
  icon,
  iconClassName,
  title,
  children,
  className,
}: RoleSectionProps) => (
  <Card className={cn("rounded-2xl border-0 py-0 shadow-xs", className)}>
    <CardContent className="p-0 flex">
      <Accent color={accent} />
      <div className="p-6 w-full">
        <div className="flex items-center mb-3">
          <div
            className={cn(
              "mr-3 inline-flex items-center justify-center rounded-full w-9 h-9 [&_svg]:h-5 [&_svg]:w-5",
              iconClassName
            )}
          >
            {icon}
          </div>
          <h5 className="text-lg font-semibold mb-0">{title}</h5>
        </div>
        {children}
      </div>
    </CardContent>
  </Card>
);

const FeatureItem = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-start gap-2 py-1">
    <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-600 shrink-0" />
    <span className="text-sm">{children}</span>
  </div>
);

const HeaderCard = ({ username }: { username: string }) => {
  const { t } = useTranslation("user");

  return (
    <Card className="mb-4 rounded-2xl border-0 py-0 shadow-xs">
      <CardContent className="flex items-center p-6">
        <div className="mr-4 flex items-center justify-center rounded-full w-14 h-14 bg-blue-100 dark:bg-blue-900">
          <UserIcon className="text-xl text-blue-600 dark:text-blue-400" />
        </div>
        <div className="grow">
          <h3 className="text-xl font-semibold mb-1">
            {t("dashboard.welcome", { username })}
          </h3>
          <div className="text-muted-foreground">
            {t("dashboard.welcomeBack")}
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button asChild variant="outline" className="gap-2">
            <Link to="/user/profile">
              <Eye className="h-4 w-4" />
              {t("dashboard.showProfile")}
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link to="/user/profile?edit">
              <UserPen className="h-4 w-4" />
              {t("dashboard.editProfile")}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default function UserDashboard({ user }: UserDashboardProps) {
  const { t } = useTranslation("user");

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4">
      <HeaderCard username={user.username} />

      {/* Admin Section */}
      <Can I={Action.READ} a={SubjectType.ADMIN_CONTENT}>
        <RoleSection
          accent="#fbbf24"
          icon={<Crown />}
          iconClassName="bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400"
          title={t("dashboard.admin.title")}
          className="mb-3"
        >
          <p className="text-muted-foreground mb-0">
            {t("dashboard.admin.text")}
          </p>
        </RoleSection>
      </Can>

      {/* Moderator Section (visible only if not admin) */}
      <Can I={Action.READ} a={SubjectType.MODERATOR_CONTENT}>
        <Can not I={Action.READ} a={SubjectType.ADMIN_CONTENT}>
          <RoleSection
            accent="#3b82f6"
            icon={<Shield />}
            iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400"
            title={t("dashboard.moderator.title")}
            className="mb-3"
          >
            <p className="text-muted-foreground mb-3">
              {t("dashboard.moderator.intro")}
            </p>
            <div className="space-y-1">
              <FeatureItem>
                {t("dashboard.moderator.features.delete")}
              </FeatureItem>
              <FeatureItem>
                {t("dashboard.moderator.features.rules")}
              </FeatureItem>
              <FeatureItem>
                {t("dashboard.moderator.features.resolve")}
              </FeatureItem>
            </div>
          </RoleSection>
        </Can>
      </Can>

      {/* Member Section (visible only if not moderator) */}
      <Can I={Action.READ} a={SubjectType.MEMBER_CONTENT}>
        <Can not I={Action.READ} a={SubjectType.MODERATOR_CONTENT}>
          <RoleSection
            accent="#3b82f6"
            icon={<UserIcon />}
            iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400"
            title={t("dashboard.member.title")}
          >
            <p className="text-muted-foreground mb-3">
              {t("dashboard.member.intro")}
            </p>
            <div className="space-y-1">
              <FeatureItem>
                {t("dashboard.member.features.partner")}
              </FeatureItem>
              <FeatureItem>
                {t("dashboard.member.features.private")}
              </FeatureItem>
              <FeatureItem>
                {t("dashboard.member.features.profile")}
              </FeatureItem>
            </div>
          </RoleSection>
        </Can>
      </Can>
    </div>
  );
}
