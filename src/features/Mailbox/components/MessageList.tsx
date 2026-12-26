import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Archive, Inbox, Mail, MailOpen, Trash2 } from "lucide-react";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import ModerationActions, {
  type ModerationAction,
} from "@/components/ModerationActions";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useMailboxMessages,
  useModerateMessages,
} from "@/features/Mailbox/hooks/useMailbox";
import type {
  MailboxTab,
  MessageState,
} from "@/features/Mailbox/types/mailbox";
import {
  memberName,
  readMailboxTab,
} from "@/features/Mailbox/utils/memberName";
import { useNow } from "@/lib/time/useNow";
import { diffForHumans } from "@/lib/utils/helper";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";
import { cn } from "@/lib/utils";
import { useConfirm } from "@/contexts/ConfirmContext";

const TABS: readonly { value: MailboxTab; icon: typeof Inbox }[] = [
  { value: "inbox", icon: Inbox },
  { value: "archived", icon: Archive },
  { value: "deleted", icon: Trash2 },
];

// La boîte du membre connecté : un onglet par dossier (`?tab=`), la page
// (`?page=`) dans l'URL, et une sélection pour changer l'état de plusieurs
// messages d'un geste.
export default function MessageList() {
  const { t, i18n } = useTranslation("mailbox");
  const confirm = useConfirm();
  const locale = i18n.language.startsWith("fr") ? "fr" : "en";
  const now = useNow();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = readMailboxTab(searchParams);
  const page = readPageParam(searchParams);
  const { items, totalPages, isPending, isFetching, isError } =
    useMailboxMessages(tab, page);
  const moderateMutation = useModerateMessages();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // La sélection ne vaut que pour la page affichée.
  const listKey = `${tab}-${page}`;
  const [selectionKey, setSelectionKey] = useState(listKey);
  if (selectionKey !== listKey) {
    setSelectionKey(listKey);
    setSelectedIds([]);
  }

  const archive: ModerationAction<MessageState> = {
    key: "archived",
    label: t("moderation.archived"),
    icon: <Archive />,
  };
  const trash: ModerationAction<MessageState> = {
    key: "deleted",
    label: t("moderation.deleted"),
    icon: <Trash2 />,
  };
  // Un dossier ne propose pas d'y ranger ce qu'il contient : ses actions en
  // sortent la sélection, vers la boîte de réception ou l'autre dossier.
  const actions: readonly ModerationAction<MessageState>[] =
    tab === "inbox"
      ? [
          { key: "unread", label: t("moderation.unread"), icon: <Mail /> },
          { key: "read", label: t("moderation.read"), icon: <MailOpen /> },
          archive,
          trash,
        ]
      : [
          { key: "read", label: t("moderation.restore"), icon: <Inbox /> },
          tab === "archived" ? trash : archive,
        ];

  const handleAction = async (state: MessageState) => {
    const messages = [...selectedIds];
    // Hors de la boîte de réception, « read » remet la sélection dans la boîte.
    const confirmKey = tab !== "inbox" && state === "read" ? "restore" : state;
    const confirmed = await confirm({
      title: t(`list.confirm.${confirmKey}`, { count: messages.length }),
      confirmLabel: t(`moderation.${confirmKey}`),
      destructive: state === "deleted",
    });
    if (!confirmed) return;
    moderateMutation.mutate(
      { state, messages },
      {
        onSuccess: () => {
          toast.success(
            t("list.toast.moderateSuccess", { count: messages.length })
          );
          setSelectedIds([]);
        },
        onError: () => toast.error(t("list.toast.moderateError")),
      }
    );
  };

  const toggle = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((other) => other !== id) : [...prev, id]
    );

  const handleTabChange = (value: string) => {
    setSearchParams(() => {
      const next = new URLSearchParams();
      if (value !== "inbox") next.set("tab", value);
      return next;
    });
  };

  const renderContent = () => {
    if (isPending) return <Spinner loading={isPending} />;
    if (isError) return <ErrorLoadingCard message={t("errors.loadEntries")} />;

    if (isPastLastPage(page, totalPages)) {
      return (
        <LastPageRedirect totalPages={totalPages} isFetching={isFetching} />
      );
    }

    if (items.length === 0) {
      return (
        <p className="py-8 text-center text-muted-foreground">
          {t(`list.empty.${tab}`)}
        </p>
      );
    }

    const pagination = (
      <Paginate
        currentPage={page}
        pageCount={totalPages}
        onPageChange={(nextPage) =>
          setSearchParams((params) => setPageParam(params, nextPage))
        }
        previousLabel={t("list.previous")}
        nextLabel={t("list.next")}
      />
    );

    return (
      <div className="flex flex-col gap-4">
        {pagination}
        <ModerationActions
          ids={items.map((message) => message.id)}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          actions={actions}
          onAction={handleAction}
          isBusy={moderateMutation.isPending}
        />
        <div className="overflow-hidden rounded-xl border bg-card">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[2.5rem_10rem_1fr_9rem] gap-3 border-b bg-muted px-4 py-3 text-sm font-bold md:grid"
          >
            <span>#</span>
            <span>{t("list.table.from")}</span>
            <span>{t("list.table.subject")}</span>
            <span className="text-center">{t("list.table.date")}</span>
          </div>
          <ul aria-label={t(`list.tabs.${tab}`)}>
            {items.map((message) => {
              const isUnread = message.state === "unread";

              return (
                <li
                  key={message.id}
                  className={cn(
                    "grid grid-cols-[2.5rem_1fr] gap-x-3 gap-y-1 border-b px-4 py-3 last:border-b-0 md:grid-cols-[2.5rem_10rem_1fr_9rem] md:items-center",
                    isUnread && "bg-muted/60 font-semibold"
                  )}
                >
                  <Checkbox
                    checked={selectedIds.includes(message.id)}
                    onCheckedChange={() => toggle(message.id)}
                    aria-label={t("list.table.select", {
                      subject: message.subject,
                    })}
                    className="row-span-2 md:row-span-1"
                  />
                  <span className="truncate text-sm">
                    {memberName(message.sender, t)}
                  </span>
                  <Link
                    to={`/user/mailbox/${message.id}`}
                    className="col-start-2 truncate text-primary hover:underline md:col-start-auto"
                  >
                    {isUnread && (
                      <span className="sr-only">
                        {t("list.table.unread")} :{" "}
                      </span>
                    )}
                    {message.subject}
                  </Link>
                  <span className="col-start-2 text-sm text-muted-foreground md:col-start-auto md:text-center">
                    {diffForHumans(message.createdAt, now, locale)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        {pagination}
      </div>
    );
  };

  return (
    <Tabs value={tab} onValueChange={handleTabChange} className="gap-6">
      <TabsList aria-label={t("list.tabs.label")} className="mx-auto flex-wrap">
        {TABS.map(({ value, icon: Icon }) => (
          <TabsTrigger key={value} value={value}>
            <Icon aria-hidden="true" />
            {t(`list.tabs.${value}`)}
          </TabsTrigger>
        ))}
      </TabsList>
      {renderContent()}
    </Tabs>
  );
}
