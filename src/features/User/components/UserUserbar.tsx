import { useTranslation } from "react-i18next";
import { resolveStaticUrl } from "@/lib/utils/url";

interface UserUserbarProps {
  userbarUrl: string | null;
  username: string;
}

export default function UserUserbar({
  userbarUrl,
  username,
}: UserUserbarProps) {
  const { t } = useTranslation("user");

  if (!userbarUrl) {
    return null;
  }

  return (
    <img
      src={resolveStaticUrl(userbarUrl)}
      alt={t("userbar.alt", { username })}
      width={350}
      height={19}
      className="max-w-full h-auto"
    />
  );
}
