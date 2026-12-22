import { useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router";
import { Archive, Inbox, Mail, Reply, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import MessageDetailCard from "@/features/Mailbox/components/MessageDetailCard";
import {
  useChangeMessageState,
  useDeleteMessage,
  useReceivedMessage,
} from "@/features/Mailbox/hooks/useMailbox";
import type { MessageState } from "@/features/Mailbox/types/mailbox";
import { useConfirm } from "@/contexts/ConfirmContext";

type StateAction = "unread" | "read" | "archived" | "deleted";

const ACTION_ICONS: Record<StateAction, typeof Mail> = {
  unread: Mail,
  read: Inbox,
  archived: Archive,
  deleted: Trash2,
};

// Les déplacements proposés selon le dossier du message.
const actionsFor = (state: MessageState): StateAction[] => {
  if (state === "archived") return ["read", "deleted"];
  if (state === "deleted") return ["read"];
  return ["unread", "archived", "deleted"];
};

export default function MessageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation("mailbox");
  const confirm = useConfirm();
  const { setBreadcrumbItems } = useBreadcrumb();
  const navigate = useNavigate();
  const { data: message, isPending, isError } = useReceivedMessage(id);
  const stateMutation = useChangeMessageState();
  const deleteMutation = useDeleteMessage();
  const { mutate: changeState } = stateMutation;
  // Message déjà marqué lu à l'ouverture : « Marquer comme non lu » ne doit
  // pas être annulé aussitôt.
  const markedReadIdRef = useRef<string | null>(null);
  const messageState = message?.state;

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
      {
        key: "user-mailbox-detail",
        title: t("breadcrumb.detail"),
        active: true,
      },
    ]);
  }, [setBreadcrumbItems, t]);

  // Lire un message ne le marque pas lu côté API : on le fait à l'ouverture,
  // comme sur en_develop.
  useEffect(() => {
    if (id && messageState === "unread" && markedReadIdRef.current !== id) {
      markedReadIdRef.current = id;
      changeState({ id, state: "read" });
    }
  }, [changeState, id, messageState]);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) {
    return (
      <PageShell>
        <ErrorLoadingCard message={t("errors.loadMessage")} />
      </PageShell>
    );
  }

  const isBusy = stateMutation.isPending || deleteMutation.isPending;

  const handleState = async (state: StateAction) => {
    const confirmed = await confirm({
      title: t(`actions.${state}.confirm`),
      confirmLabel: t(`actions.${state}.label`),
      destructive: state === "deleted",
    });
    if (!confirmed) return;

    changeState(
      { id: message.id, state },
      {
        onSuccess: () => toast.success(t(`actions.${state}.success`)),
        onError: () => toast.error(t(`actions.${state}.error`)),
      }
    );
  };

  const handleDestroy = async () => {
    const confirmed = await confirm({
      title: t("actions.destroy.confirm"),
      confirmLabel: t("actions.destroy.label"),
      destructive: true,
    });
    if (!confirmed) return;

    deleteMutation.mutate(message.id, {
      onSuccess: () => {
        toast.success(t("actions.destroy.success"));
        navigate("/user/mailbox?tab=deleted");
      },
      onError: () => toast.error(t("actions.destroy.error")),
    });
  };

  const actions = (
    <div className="flex flex-wrap gap-2">
      {message.sender && message.state !== "deleted" && (
        <Button asChild size="icon">
          <Link
            to={`/user/mailbox/answer/${message.id}`}
            aria-label={t("actions.reply")}
            title={t("actions.reply")}
          >
            <Reply aria-hidden="true" />
          </Link>
        </Button>
      )}
      {actionsFor(message.state).map((state) => {
        const Icon = ACTION_ICONS[state];

        return (
          <Button
            key={state}
            type="button"
            size="icon"
            variant={state === "deleted" ? "destructive" : "outline"}
            aria-label={t(`actions.${state}.label`)}
            title={t(`actions.${state}.label`)}
            disabled={isBusy}
            onClick={() => handleState(state)}
          >
            <Icon aria-hidden="true" />
          </Button>
        );
      })}
      {message.state === "deleted" && (
        <Button
          type="button"
          size="icon"
          variant="destructive"
          aria-label={t("actions.destroy.label")}
          title={t("actions.destroy.label")}
          disabled={isBusy}
          onClick={handleDestroy}
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{t("helmet.detail.title")}</title>
        <meta name="description" content={t("helmet.detail.description")} />
      </Helmet>

      <PageShell>
        <MessageDetailCard message={message} actions={actions} />
      </PageShell>
    </>
  );
}
