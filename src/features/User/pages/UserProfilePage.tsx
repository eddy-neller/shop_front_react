import UserProfileCard from "@/features/User/components/UserProfileCard";
import UserErrorCard from "@/features/User/components/UserErrorCard";
import { useMe } from "@/features/User/hooks/useUser";
import { useMyMember } from "@/features/User/hooks/useMember";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";

const UserProfilePage = () => {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("user");

  const { data: user, isPending, isError } = useMe();
  // Un profil communautaire en erreur n'empêche pas d'afficher le compte.
  const { data: member, isPending: isMemberPending } = useMyMember();

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "user",
        linkProps: { to: "/user" },
        title: t("breadcrumb.dashboard"),
      },
      { key: "profile", title: t("breadcrumb.profile"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  if (isPending || isMemberPending) return <Spinner loading fullscreen />;
  if (isError || !user) {
    return (
      <PageShell>
        <UserErrorCard />
      </PageShell>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("helmet.profile.title")}</title>
        <meta name="description" content={t("helmet.profile.description")} />
      </Helmet>

      <PageShell>
        <UserProfileCard user={user} member={member} />
      </PageShell>
    </>
  );
};

export default UserProfilePage;
