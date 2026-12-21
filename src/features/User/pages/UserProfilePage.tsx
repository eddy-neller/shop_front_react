import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import UserProfileCard from "@/features/User/components/UserProfileCard";
import UserErrorCard from "@/features/User/components/UserErrorCard";
import { useMe } from "@/features/User/hooks/useUser";
import { useMyMember } from "@/features/User/hooks/useMember";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";

// Paramètre d'URL du mode édition : `/user/profile?edit`.
const EDIT_PARAM = "edit";

const UserProfilePage = () => {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("user");
  const [searchParams, setSearchParams] = useSearchParams();
  const isEditing = searchParams.has(EDIT_PARAM);

  const { data: user, isPending, isError } = useMe();
  // Un profil communautaire en erreur n'empêche pas d'afficher le compte.
  const { data: member, isPending: isMemberPending } = useMyMember();

  useEffect(() => {
    const dashboard = {
      key: "user",
      linkProps: { to: "/user" },
      title: t("breadcrumb.dashboard"),
    };

    setBreadcrumbItems(
      isEditing
        ? [
            dashboard,
            {
              key: "profile",
              linkProps: { to: "/user/profile" },
              title: t("breadcrumb.profile"),
            },
            {
              key: "edit-profile",
              title: t("breadcrumb.editProfile"),
              active: true,
            },
          ]
        : [
            dashboard,
            { key: "profile", title: t("breadcrumb.profile"), active: true },
          ]
    );
  }, [isEditing, setBreadcrumbItems, t]);

  // Entrer en édition ajoute une entrée d'historique (le retour du navigateur
  // en sort) ; en sortir la remplace, pour que le retour ne la rouvre pas.
  const startEditing = () => {
    setSearchParams({ [EDIT_PARAM]: "" });
  };
  const stopEditing = () => {
    setSearchParams({}, { replace: true });
  };

  if (isPending || isMemberPending) return <Spinner loading fullscreen />;
  if (isError || !user) {
    return (
      <PageShell>
        <UserErrorCard />
      </PageShell>
    );
  }

  const helmet = isEditing ? "editProfile" : "profile";

  return (
    <>
      <Helmet>
        <title>{t(`helmet.${helmet}.title`)}</title>
        <meta name="description" content={t(`helmet.${helmet}.description`)} />
      </Helmet>

      <PageShell>
        <UserProfileCard
          user={user}
          member={member}
          isEditing={isEditing}
          onEdit={startEditing}
          onEditEnd={stopEditing}
        />
      </PageShell>
    </>
  );
};

export default UserProfilePage;
