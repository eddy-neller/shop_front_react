import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import EditProfileForm from "@/features/User/components/EditProfileForm";
import UserErrorCard from "@/features/User/components/UserErrorCard";
import { useMyMember } from "@/features/User/hooks/useMember";

const UserEditProfilePage = () => {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("user");
  const { data: member, isPending, isError } = useMyMember();

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "user",
        linkProps: { to: "/user" },
        title: t("breadcrumb.dashboard"),
      },
      {
        key: "edit-profile",
        title: t("breadcrumb.editProfile"),
        active: true,
      },
    ]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.editProfile.title")}</title>
        <meta
          name="description"
          content={t("helmet.editProfile.description")}
        />
      </Helmet>

      {isPending ? (
        <Spinner loading fullscreen />
      ) : (
        <PageShell>
          {isError ? <UserErrorCard /> : <EditProfileForm member={member} />}
        </PageShell>
      )}
    </>
  );
};

export default UserEditProfilePage;
