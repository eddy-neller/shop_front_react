import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";

interface UserRoleProps {
  readonly roles: readonly string[];
}

// Couleur du libellé par rôle, avec sa variante pour le mode sombre.
const ROLE_CLASS = {
  admin: "text-red-600 dark:text-red-400",
  moderator: "text-blue-700 dark:text-blue-400",
  member: "text-green-700 dark:text-green-400",
  unknown: "text-muted-foreground",
} as const;

export default function UserRole({ roles }: UserRoleProps) {
  const { t } = useTranslation("user");

  const getRoleInfo = () => {
    if (roles && roles.length > 0) {
      if (roles.includes("ROLE_ADMIN")) {
        return { label: t("roles.admin"), className: ROLE_CLASS.admin };
      }
      if (roles.includes("ROLE_MODERATEUR")) {
        return { label: t("roles.moderator"), className: ROLE_CLASS.moderator };
      }
      if (roles.includes("ROLE_USER")) {
        return { label: t("roles.member"), className: ROLE_CLASS.member };
      }
    }

    return { label: t("roles.unknown"), className: ROLE_CLASS.unknown };
  };

  const { label, className } = getRoleInfo();

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <Badge variant="outline" className={className}>
        {label}
      </Badge>
    </div>
  );
}
