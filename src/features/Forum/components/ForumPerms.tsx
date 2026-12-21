import { useTranslation } from "react-i18next";
import { Can } from "@/contexts/AbilityContext";
import { Action, SubjectType } from "@/lib/utils/ability";

// Ce que le lecteur peut faire dans le forum, comme sur en_develop.
export default function ForumPerms() {
  const { t } = useTranslation("forum");

  return (
    <ul aria-label={t("perms.label")} className="text-sm text-muted-foreground">
      <li>{t("perms.read")}</li>
      <Can I={Action.CREATE} a={SubjectType.FORUM_TOPIC}>
        <li>{t("perms.addTopic")}</li>
        <li>{t("perms.addAnswer")}</li>
        <li>{t("perms.editAnswers")}</li>
      </Can>
      <Can I={Action.MODERATE} a={SubjectType.FORUM_TOPIC}>
        <li>{t("perms.moderatorEditDelete")}</li>
        <li>{t("perms.moderate")}</li>
      </Can>
      <Can not I={Action.CREATE} a={SubjectType.FORUM_TOPIC}>
        <li>{t("perms.cannotAddTopic")}</li>
        <li>{t("perms.cannotAddAnswer")}</li>
        <li>{t("perms.cannotEditAnswers")}</li>
      </Can>
    </ul>
  );
}
