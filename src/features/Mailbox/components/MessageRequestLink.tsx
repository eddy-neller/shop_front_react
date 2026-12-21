import { Link } from "react-router";
import { Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

interface MessageRequestLinkProps {
  readonly memberId: string;
}

// « Envoyer un message », depuis le profil public d'un membre.
export default function MessageRequestLink({
  memberId,
}: MessageRequestLinkProps) {
  const { t } = useTranslation("mailbox");

  return (
    <Button asChild variant="outline" size="sm">
      <Link to={`/user/mailbox/add?to=${encodeURIComponent(memberId)}`}>
        <Send aria-hidden="true" />
        {t("nav.sendMessage")}
      </Link>
    </Button>
  );
}
