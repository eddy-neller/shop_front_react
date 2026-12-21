import { Lock, MessageSquare, Pin } from "lucide-react";
import { useTranslation } from "react-i18next";

// Légende des icônes de la liste des sujets.
export default function TopicLegend() {
  const { t } = useTranslation("forum-sujet");

  return (
    <ul aria-label={t("legend.label")} className="flex flex-col gap-1 text-sm">
      <li className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
        {t("legend.open")}
      </li>
      <li className="flex items-center gap-2">
        <Lock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        {t("legend.closed")}
      </li>
      <li className="flex items-center gap-2">
        <Pin
          className="h-4 w-4 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        {t("legend.pinned")}
      </li>
    </ul>
  );
}
