import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowLeft, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LoadingButton from "@/components/LoadingButton";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import ContactMemberPicker from "@/features/Contact/components/ContactMemberPicker";
import { useAddContact } from "@/features/Contact/hooks/useContacts";
import UserAvatar from "@/features/User/components/UserAvatar";
import { useMember } from "@/features/User/hooks/useMember";
import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

// Demande de contact à un membre (`/user/contact/add?member=<id>`), ouverte
// depuis son profil public. Sans membre dans l'URL, la page le fait choisir
// dans l'annuaire, comme la liste déroulante d'en_develop.
export default function ContactAddPage() {
  const { t } = useTranslation("contact");
  const { setBreadcrumbItems } = useBreadcrumb();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const memberId = searchParams.get("member") ?? undefined;
  const viewerId = useAuthUser()?.id;
  const isSelf = !!memberId && memberId === viewerId;
  const member = useMember(isSelf ? undefined : memberId);
  const mutation = useAddContact();

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "user",
        title: t("breadcrumb.dashboard"),
        linkProps: { to: "/user" },
      },
      {
        key: "user-contact",
        title: t("breadcrumb.home"),
        linkProps: { to: "/user/contact" },
      },
      { key: "user-contact-add", title: t("breadcrumb.add"), active: true },
    ]);
  }, [setBreadcrumbItems, t]);

  const renderContent = () => {
    if (!memberId) {
      return (
        <ContactMemberPicker onPick={(id) => setSearchParams({ member: id })} />
      );
    }
    if (isSelf) {
      return (
        <p className="text-center text-muted-foreground">{t("add.self")}</p>
      );
    }
    if (member.isPending) return <Spinner loading />;
    if (member.isError) {
      return <ErrorLoadingCard message={t("errors.loadMember")} />;
    }

    const username = member.data.username
      ? coupeMot(supRepLettre(member.data.username), 15)
      : t("card.anonymous");

    const submit = () =>
      mutation.mutate(
        { recipientId: memberId },
        {
          onSuccess: () => {
            toast.success(t("add.success"));
            navigate("/user/contact?tab=sent");
          },
          onError: (error) =>
            handleAxiosError(error, undefined, true, t("add.error")),
        }
      );

    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <UserAvatar username={username} />
        <p className="text-lg font-semibold">{t("add.intro", { username })}</p>
        <p className="text-sm text-muted-foreground">
          {t("add.explain", { username })}
        </p>
        <LoadingButton
          type="button"
          onClick={submit}
          isBusy={mutation.isPending}
          label={t("add.submit.label")}
          busyLabel={t("add.submit.busy")}
          icon={<UserPlus className="h-4 w-4" />}
        />
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>{t("helmet.add.title")}</title>
        <meta name="description" content={t("helmet.add.description")} />
      </Helmet>

      <PageShell>
        <Card className="mx-auto max-w-xl">
          <CardContent className="flex flex-col gap-6">
            {renderContent()}
            <Button asChild variant="link" className="self-center">
              <Link to="/user/contact">
                <ArrowLeft aria-hidden="true" />
                {t("add.back")}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </PageShell>
    </>
  );
}
