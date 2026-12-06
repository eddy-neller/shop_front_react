import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import UserDashboard from "@/features/User/components/UserDashboard";
import { useTranslation } from "react-i18next";
import Spinner from "@/components/Spinner";
import UserErrorCard from "@/features/User/components/UserErrorCard";
import { useMe } from "@/features/User/hooks/useUser";
import PageShell from "@/components/layout/PageShell";

const UserHomePage = () => {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("user");

  const { data: user, isPending, isError } = useMe();

  useEffect(() => {
    setBreadcrumbItems([
      { key: "user", title: t("breadcrumb.dashboard"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError || !user) {
    return (
      <PageShell className="py-8">
        <UserErrorCard />
      </PageShell>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell className="py-8">
        <UserDashboard user={user} />
      </PageShell>
    </>
  );
};

export default UserHomePage;
