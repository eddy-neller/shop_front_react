import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import MessageForm from "@/features/Mailbox/components/MessageForm";
import { useReceivedMessage } from "@/features/Mailbox/hooks/useMailbox";
import { SUBJECT_MAX_LENGTH } from "@/features/Mailbox/schemas/message";
import type { MailboxMember } from "@/features/Mailbox/types/mailbox";
import { useMember, useMyMember } from "@/features/User/hooks/useMember";

const answerSubject = (subject: string) =>
  `RE: ${subject}`.slice(0, SUBJECT_MAX_LENGTH);

// Nouveau message (`/user/mailbox/add`, `?to=<id>` depuis un profil public)
// ou réponse (`/user/mailbox/answer/:id`). Les destinataires se cherchent dans
// l'annuaire des membres, comme sur en_develop.
export default function MessageAddPage() {
  const { id } = useParams<{ id: string }>();
  const isAnswer = id !== undefined;
  const [searchParams] = useSearchParams();
  const viewerId = useAuthUser()?.id ?? "";
  const toParam = searchParams.get("to");
  const toId =
    !isAnswer && toParam && toParam !== viewerId ? toParam : undefined;
  const { t } = useTranslation("mailbox");
  const { setBreadcrumbItems } = useBreadcrumb();
  const answered = useReceivedMessage(id);
  const target = useMember(toId);
  // Le profil n'illustre que l'aperçu : le formulaire ne l'attend pas.
  const me = useMyMember();
  const pageTitle = isAnswer ? t("breadcrumb.answer") : t("breadcrumb.add");

  useEffect(() => {
    setBreadcrumbItems([
      {
        key: "user",
        title: t("breadcrumb.dashboard"),
        linkProps: { to: "/user" },
      },
      {
        key: "user-mailbox",
        title: t("breadcrumb.inbox"),
        linkProps: { to: "/user/mailbox" },
      },
      { key: "user-mailbox-add", title: pageTitle, active: true },
    ]);
  }, [pageTitle, setBreadcrumbItems, t]);

  const sender: MailboxMember = {
    userAccountId: viewerId,
    username: me.data?.username ?? null,
  };

  const renderForm = () => {
    if (isAnswer) {
      if (answered.isPending) return <Spinner loading />;
      // Pas de réponse à un ancien membre : il n'a plus de boîte.
      if (answered.isError || !answered.data.sender) {
        return <ErrorLoadingCard message={t("errors.loadMessage")} />;
      }

      const recipient = answered.data.sender;

      return (
        <MessageForm
          defaultRecipients={[recipient]}
          defaultValues={{
            subject: answerSubject(answered.data.subject),
            body: "",
          }}
          sender={sender}
          isAnswer
        />
      );
    }

    if (toId && target.isPending) return <Spinner loading />;

    // Le membre du lien est déjà choisi ; un lien vers un membre inconnu
    // ouvre le formulaire vide.
    const targetMember: MailboxMember | undefined =
      toId && target.data
        ? { userAccountId: toId, username: target.data.username }
        : undefined;

    return (
      <MessageForm
        defaultRecipients={targetMember ? [targetMember] : []}
        defaultValues={{ subject: "", body: "" }}
        sender={sender}
      />
    );
  };

  return (
    <>
      <Helmet>
        <title>{t("helmet.add.title")}</title>
        <meta name="description" content={t("helmet.add.description")} />
      </Helmet>

      <PageShell>
        <PageHeader title={pageTitle}>
          {isAnswer ? answered.data?.subject : t("add.tagline")}
        </PageHeader>
        {renderForm()}
      </PageShell>
    </>
  );
}
