import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import EditPasswordForm from "@/features/User/components/EditPasswordForm";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import PageShell from "@/components/layout/PageShell";

const UserEditPasswordPage = () => {
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("user");

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "user",
        linkProps: { to: "/user" },
        title: t("breadcrumb.dashboard"),
      },
      {
        key: "edit-password",
        title: t("breadcrumb.editPassword"),
        active: true,
      },
    ]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.editPassword.title")}</title>
        <meta
          name="description"
          content={t("helmet.editPassword.description")}
        />
      </Helmet>

      <PageShell className="py-8">
        <EditPasswordForm />
      </PageShell>
    </>
  );
};

export default UserEditPasswordPage;
