import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { Inbox, Send, Users } from "lucide-react";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import ContactCard, {
  type ContactAction,
} from "@/features/Contact/components/ContactCard";
import {
  useAnswerContact,
  useContacts,
  useDeleteContact,
} from "@/features/Contact/hooks/useContacts";
import type { Contact, ContactTab } from "@/features/Contact/types/contact";
import {
  otherMember,
  readContactTab,
} from "@/features/Contact/utils/contactMember";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";
import { useConfirm } from "@/contexts/ConfirmContext";

const TABS: readonly { value: ContactTab; icon: typeof Users }[] = [
  { value: "accepted", icon: Users },
  { value: "received", icon: Inbox },
  { value: "sent", icon: Send },
];

// Contacts et demandes du membre connecté. L'onglet (`?tab=`) et la page
// (`?page=`) vivent dans l'URL.
export default function ContactList() {
  const { t } = useTranslation("contact");
  const confirm = useConfirm();
  const viewerId = useAuthUser()?.id ?? "";
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = readContactTab(searchParams);
  const page = readPageParam(searchParams);
  const { data, isPending, isFetching, isError } = useContacts(tab, page);
  const answerMutation = useAnswerContact();
  const deleteMutation = useDeleteContact();

  const handleTabChange = (value: string) => {
    setSearchParams(() => {
      const next = new URLSearchParams();
      if (value !== "accepted") next.set("tab", value);
      return next;
    });
  };

  const handleAction = async (action: ContactAction, contact: Contact) => {
    const username =
      otherMember(contact, viewerId).username ?? t("card.anonymous");

    const confirmed = await confirm({
      title: t(`actions.${action}.confirm`, { username }),
      confirmLabel: t(`actions.${action}.button`),
      destructive: action !== "accept",
    });
    if (!confirmed) return;

    const callbacks = {
      onSuccess: () => toast.success(t(`actions.${action}.success`)),
      onError: () => toast.error(t(`actions.${action}.error`)),
    };

    if (action === "accept" || action === "ignore") {
      answerMutation.mutate(
        {
          id: contact.id,
          payload: { state: action === "accept" ? "accepted" : "ignored" },
        },
        callbacks
      );
    } else {
      deleteMutation.mutate(contact.id, callbacks);
    }
  };

  const busyId =
    (answerMutation.isPending && answerMutation.variables?.id) ||
    (deleteMutation.isPending && deleteMutation.variables) ||
    null;

  const renderContent = () => {
    if (isPending) return <Spinner loading={isPending} />;
    if (isError) return <ErrorLoadingCard message={t("errors.loadEntries")} />;

    if (isPastLastPage(page, data.totalPages)) {
      return (
        <LastPageRedirect
          totalPages={data.totalPages}
          isFetching={isFetching}
        />
      );
    }

    if (data.items.length === 0) {
      return (
        <p className="py-8 text-center text-muted-foreground">
          {t(`list.empty.${tab}`)}
        </p>
      );
    }

    const pagination = (
      <Paginate
        currentPage={page}
        pageCount={data.totalPages}
        onPageChange={(nextPage) =>
          setSearchParams((params) => setPageParam(params, nextPage))
        }
        previousLabel={t("list.previous")}
        nextLabel={t("list.next")}
      />
    );

    return (
      <div className="flex flex-col gap-6">
        {pagination}
        <ul
          aria-label={t(`list.tabs.${tab}`)}
          className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        >
          {data.items.map((contact) => (
            <li key={contact.id}>
              <ContactCard
                contact={contact}
                member={otherMember(contact, viewerId)}
                tab={tab}
                onAction={handleAction}
                isBusy={busyId === contact.id}
              />
            </li>
          ))}
        </ul>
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
