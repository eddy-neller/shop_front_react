import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { UserRound } from "lucide-react";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOtherMembers } from "@/features/User/hooks/useMember";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

// Assez pour trouver un membre d'un coup d'œil ; au-delà, on affine la
// recherche plutôt que de feuilleter.
export const MEMBER_PICKER_SIZE = 10;
// La recherche part quand la saisie se pose, pas à chaque touche.
export const MEMBER_SEARCH_DELAY_MS = 300;

interface ContactMemberPickerProps {
  onPick: (userAccountId: string) => void;
}

// Le choix du membre à ajouter, dans l'annuaire (`/community/members/others`),
// comme la liste déroulante d'en_develop : cherché par pseudo, trié par pseudo.
export default function ContactMemberPicker({
  onPick,
}: ContactMemberPickerProps) {
  const { t } = useTranslation("contact");
  const searchId = useId();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const members = useOtherMembers({
    q,
    page: 1,
    itemsPerPage: MEMBER_PICKER_SIZE,
  });

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), MEMBER_SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const renderMembers = () => {
    if (members.isPending) return <Spinner loading />;
    if (members.isError) {
      return <ErrorLoadingCard message={t("errors.loadMembers")} />;
    }
    if (members.data.items.length === 0) {
      return (
        <p className="text-center text-sm text-muted-foreground">
          {q ? t("add.picker.noMatch") : t("add.picker.empty")}
        </p>
      );
    }

    const hidden = members.data.totalItems - members.data.items.length;

    return (
      <>
        <ul aria-label={t("add.picker.list")} className="flex flex-col gap-1">
          {members.data.items.map((member) => (
            <li key={member.userAccountId}>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={() => onPick(member.userAccountId)}
              >
                <UserRound aria-hidden="true" />
                {member.username
                  ? coupeMot(supRepLettre(member.username), 30)
                  : t("card.anonymous")}
              </Button>
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <p className="text-center text-sm text-muted-foreground">
            {t("add.picker.more", { count: hidden })}
          </p>
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-muted-foreground">{t("add.noMember")}</p>
      <div className="flex flex-col gap-2">
        <Label htmlFor={searchId}>{t("add.picker.search")}</Label>
        <Input
          id={searchId}
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("add.picker.placeholder")}
          autoComplete="off"
        />
      </div>
      {renderMembers()}
    </div>
  );
}
