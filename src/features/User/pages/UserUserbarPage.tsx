import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import UserbarForm from "@/features/User/components/UserbarForm";
import UserErrorCard from "@/features/User/components/UserErrorCard";
import UserUserbar from "@/features/User/components/UserUserbar";
import { useMyMember } from "@/features/User/hooks/useMember";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

const UserUserbarPage = () => {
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
      { key: "userbar", title: t("breadcrumb.userbar"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.userbar.title")}</title>
        <meta name="description" content={t("helmet.userbar.description")} />
      </Helmet>

      {isPending ? (
        <Spinner loading fullscreen />
      ) : (
        <PageShell>
          {isError ? (
            <UserErrorCard />
          ) : (
            <div className="max-w-2xl mx-auto space-y-6">
              <Card>
                <CardContent className="space-y-4 text-muted-foreground">
                  <p>{t("userbarPage.p1")}</p>
                  <p>{t("userbarPage.p2")}</p>
                  <p>{t("userbarPage.p3")}</p>
                  <p>{t("userbarPage.p4")}</p>
                  {member.userbarUrl && (
                    <div className="flex justify-center pt-2">
                      <UserUserbar
                        userbarUrl={member.userbarUrl}
                        username={coupeMot(supRepLettre(member.username), 15)}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              <UserbarForm />
            </div>
          )}
        </PageShell>
      )}
    </>
  );
};

export default UserUserbarPage;
