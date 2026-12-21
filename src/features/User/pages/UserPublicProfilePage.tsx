import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { isAxiosError } from "axios";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import Spinner from "@/components/Spinner";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import PageShell from "@/components/layout/PageShell";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import ContactRequestLink from "@/features/Contact/components/ContactRequestLink";
import MessageRequestLink from "@/features/Mailbox/components/MessageRequestLink";
import MemberPublicProfileCard from "@/features/User/components/MemberPublicProfileCard";
import { useMember } from "@/features/User/hooks/useMember";

const UserPublicProfilePage = () => {
  const { id } = useParams();
  const { setBreadcrumbItems } = useBreadcrumb();
  const { t } = useTranslation("user");
  const { data: member, isPending, isError, error } = useMember(id);
  const viewerId = useAuthUser()?.id;

  const username = member?.username;

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "public-profile",
        title: username
          ? t("breadcrumb.publicProfile", { username })
          : t("breadcrumb.publicProfileFallback"),
        active: true,
      },
    ]);
  }, [username, setBreadcrumbItems, t]);

  // Compte supprimé, ou pas encore arrivé dans service_community.
  const isNotFound = isAxiosError(error) && error.response?.status === 404;

  return (
    <>
      <Helmet>
        <title>{t("helmet.publicProfile.title")}</title>
        <meta
          name="description"
          content={t("helmet.publicProfile.description")}
        />
      </Helmet>

      {isPending ? (
        <Spinner loading fullscreen />
      ) : (
        <PageShell>
          {isError ? (
            <ErrorLoadingCard
              message={
                isNotFound
                  ? t("publicProfile.notFound")
                  : t("publicProfile.error")
              }
            />
          ) : (
            <MemberPublicProfileCard
              member={member}
              action={
                // Un visiteur connecté, sur le profil d'un autre membre.
                viewerId && viewerId !== member.userAccountId ? (
                  <div className="flex flex-wrap gap-2">
                    <MessageRequestLink memberId={member.userAccountId} />
                    <ContactRequestLink memberId={member.userAccountId} />
                  </div>
                ) : undefined
              }
            />
          )}
        </PageShell>
      )}
    </>
  );
};

export default UserPublicProfilePage;
