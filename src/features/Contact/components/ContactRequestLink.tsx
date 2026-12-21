import { Link } from "react-router";
import { UserPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

interface ContactRequestLinkProps {
  readonly memberId: string;
}

// « Ajouter en contact », depuis le profil public d'un membre.
export default function ContactRequestLink({
  memberId,
}: ContactRequestLinkProps) {
  const { t } = useTranslation("contact");

  return (
    <Button asChild variant="outline" size="sm">
      <Link to={`/user/contact/add?member=${encodeURIComponent(memberId)}`}>
        <UserPlus aria-hidden="true" />
        {t("nav.addContact")}
      </Link>
    </Button>
  );
}
