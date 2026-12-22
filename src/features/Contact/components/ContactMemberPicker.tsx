import { useTranslation } from "react-i18next";
import MemberDirectoryPicker from "@/features/User/components/MemberDirectoryPicker";

interface ContactMemberPickerProps {
  onPick: (userAccountId: string) => void;
}

// Le choix du membre à ajouter, dans l'annuaire.
export default function ContactMemberPicker({
  onPick,
}: ContactMemberPickerProps) {
  const { t } = useTranslation("contact");

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-muted-foreground">{t("add.noMember")}</p>
      <MemberDirectoryPicker
        onPick={(member) => onPick(member.userAccountId)}
      />
    </div>
  );
}
