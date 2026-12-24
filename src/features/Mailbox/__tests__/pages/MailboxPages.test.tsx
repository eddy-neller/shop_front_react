import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  useAuthUser,
  useIsAuthenticated,
} from "@/features/Auth/hooks/useAuthSession";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { answerConfirm } from "@/lib/utils/tests/base-tests";
import {
  makeAxiosError,
  makeValidationError422,
} from "@/lib/utils/tests/axiosHelper";
import rawInbox from "@/features/Mailbox/__tests__/fixtures/messages-inbox.json";
import rawRead from "@/features/Mailbox/__tests__/fixtures/messages-read.json";
import rawMessage from "@/features/Mailbox/__tests__/fixtures/message.json";
import rawDeleted from "@/features/Mailbox/__tests__/fixtures/message-deleted.json";
import rawSent from "@/features/Mailbox/__tests__/fixtures/sent-message.json";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import rawAnonymousMember from "@/features/User/__tests__/fixtures/member-anonymous.json";
import rawOtherMember from "@/features/User/__tests__/fixtures/member-other.json";
import userMember from "@/features/User/__tests__/fixtures/user-member.json";
import type {
  ReceivedMessage,
  ReceivedMessageListParams,
  SentMessage,
} from "@/features/Mailbox/types/mailbox";
import type { CommunityMember } from "@/features/User/types/member";
vi.mock("@/features/Mailbox/lib/api/mailbox", () => ({
  getReceivedMessages: vi.fn(),
  getReceivedMessage: vi.fn(),
  getReceivedMessageCount: vi.fn(),
  changeReceivedMessageState: vi.fn(),
  moderateReceivedMessages: vi.fn(),
  deleteReceivedMessage: vi.fn(),
  sendMessage: vi.fn(),
}));
vi.mock("@/features/Contact/lib/api/contacts", () => ({
  getContacts: vi.fn(),
  getReceivedContacts: vi.fn(),
  getSentContacts: vi.fn(),
  getReceivedContactCount: vi.fn(),
  addContact: vi.fn(),
  answerContact: vi.fn(),
  deleteContact: vi.fn(),
}));
vi.mock("@/features/User/lib/api/member", () => ({
  getMember: vi.fn(),
  getMyMember: vi.fn(),
  getOtherMembers: vi.fn(),
}));
import {
  changeReceivedMessageState,
  deleteReceivedMessage,
  getReceivedMessage,
  getReceivedMessageCount,
  getReceivedMessages,
  moderateReceivedMessages,
  sendMessage,
} from "@/features/Mailbox/lib/api/mailbox";
import { getReceivedContactCount } from "@/features/Contact/lib/api/contacts";
import {
  getMember,
  getMyMember,
  getOtherMembers,
} from "@/features/User/lib/api/member";

const inbox = rawInbox as ReceivedMessage[];
const read = rawRead as ReceivedMessage[];
const message = rawMessage as ReceivedMessage;
const deleted = rawDeleted as ReceivedMessage;
const sent = rawSent as SentMessage;
const me = rawMember as CommunityMember;
const bruno = rawOtherMember as CommunityMember;
const anonymous = rawAnonymousMember as CommunityMember;
const chloe: CommunityMember = {
  ...bruno,
  userAccountId: "b2000000-0000-4000-8000-000000000003",
  username: "chloe",
};
// Neuf membres de plus que bruno et chloe : de quoi en choisir huit.
const crowd: CommunityMember[] = Array.from({ length: 9 }, (_, index) => ({
  ...bruno,
  userAccountId: `b3000000-0000-4000-8000-00000000000${index}`,
  username: `member${index}`,
}));

describe("Mailbox pages", () => {
  let rendered: ReturnType<typeof renderPage> | undefined;

  const setup = (path: string) => {
    rendered = renderPage(path, "UserMember");
    return rendered;
  };
  const breadcrumb = () =>
    screen.getByRole("navigation", { name: /breadcrumb/i });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: userMember.id,
      roles: userMember.roles,
    });
    vi.mocked(useIsAuthenticated).mockReturnValue(true);
    vi.mocked(getReceivedMessages).mockImplementation(
      (params: ReceivedMessageListParams) =>
        Promise.resolve(
          Array.isArray(params.state)
            ? { items: inbox, totalItems: 4, totalPages: 1 }
            : { items: read, totalItems: 2, totalPages: 1 }
        )
    );
    vi.mocked(getReceivedMessage).mockResolvedValue(message);
    vi.mocked(getReceivedMessageCount).mockResolvedValue(1);
    vi.mocked(changeReceivedMessageState).mockResolvedValue(message);
    vi.mocked(getReceivedContactCount).mockResolvedValue(0);
    vi.mocked(getOtherMembers).mockResolvedValue({
      items: [anonymous, bruno, chloe],
      totalItems: 3,
      totalPages: 1,
    });
    vi.mocked(getMyMember).mockResolvedValue(me);
    vi.mocked(getMember).mockResolvedValue(bruno);
  });

  afterEach(() => {
    rendered?.queryClient.clear();
  });

  describe("InboxPage", () => {
    it("should render the title and the breadcrumb", async () => {
      setup("/user/mailbox");
      await waitFor(() =>
        expect(document.title).toBe("E.N Develop - Mailbox - Inbox")
      );
      expect(
        within(breadcrumb()).getByRole("link", { name: "Dashboard" })
      ).toHaveAttribute("href", "/user");
    });

    it("should list the unread and read messages newest first", async () => {
      setup("/user/mailbox");
      const list = await screen.findByRole("list", { name: "Inbox" });
      const links = within(list).getAllByRole("link");
      expect(links.map((link) => link.textContent)).toEqual([
        "Release notes",
        "Unread : Dinner on Friday",
        "Forum rules",
        "Welcome aboard",
      ]);
      expect(links[1]).toHaveAttribute("href", `/user/mailbox/${message.id}`);
      // Auteur supprimé.
      expect(within(list).getByText("Former member")).toBeInTheDocument();
    });

    it("should go to the last page of the folder when the requested one is past the end", async () => {
      vi.mocked(getReceivedMessages).mockResolvedValue({
        items: read,
        totalItems: 13,
        totalPages: 3,
      });
      const { router } = setup("/user/mailbox?tab=archived&page=9");
      await waitFor(() =>
        expect(router.state.location.search).toBe("?tab=archived&page=3")
      );
    });

    it("should open again a page that was emptied then filled", async () => {
      const page = (totalPages: number, items: ReceivedMessage[]) => ({
        items,
        totalItems: items.length,
        totalPages,
      });
      // La page 2, vidée, renvoie à la première et reste vide dans le cache.
      vi.mocked(getReceivedMessages).mockImplementation((params) =>
        Promise.resolve(page(1, params.page > 1 ? [] : inbox))
      );
      const { router } = setup("/user/mailbox?page=2");
      await waitFor(() => expect(router.state.location.search).toBe(""));

      vi.mocked(getReceivedMessages).mockResolvedValue(page(2, inbox));
      await act(() => router.navigate("/user/mailbox?page=2"));

      expect(
        await screen.findByRole("list", { name: "Inbox" })
      ).toBeInTheDocument();
      expect(router.state.location.search).toBe("?page=2");
    });

    it("should show the unread count in the header", async () => {
      setup("/user/mailbox");
      expect(
        await screen.findByRole("link", {
          name: "Mailbox: 1 unread message",
        })
      ).toHaveAttribute("href", "/user/mailbox");
    });

    it("should archive the selected messages once confirmed", async () => {
      const user = userEvent.setup();
      vi.mocked(moderateReceivedMessages).mockResolvedValueOnce(undefined);
      setup("/user/mailbox");
      await screen.findByRole("list", { name: "Inbox" });
      await user.click(screen.getByRole("checkbox", { name: /forum rules/i }));
      await user.click(
        screen.getByRole("checkbox", { name: /release notes/i })
      );
      await user.click(screen.getByRole("button", { name: /actions/i }));
      await user.click(
        await screen.findByRole("menuitem", { name: "Archive the selection" })
      );
      await answerConfirm(
        user,
        "Archive the 2 selected messages?",
        "Archive the selection"
      );
      await waitFor(() =>
        expect(moderateReceivedMessages).toHaveBeenCalledWith({
          state: "archived",
          messages: [inbox[2].id, inbox[0].id],
        })
      );
      expect(toast.success).toHaveBeenCalledWith("2 messages updated.");
    });

    it("should leave the selection untouched when the confirmation is declined", async () => {
      const user = userEvent.setup();
      setup("/user/mailbox");
      await screen.findByRole("list", { name: "Inbox" });
      const box = screen.getByRole("checkbox", { name: /forum rules/i });
      await user.click(box);
      await user.click(screen.getByRole("button", { name: /actions/i }));
      await user.click(
        await screen.findByRole("menuitem", {
          name: "Move the selection to the trash",
        })
      );
      await answerConfirm(
        user,
        "Move the selected message to the trash?",
        "Cancel"
      );
      await waitFor(() =>
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
      );
      expect(moderateReceivedMessages).not.toHaveBeenCalled();
      expect(box).toHaveAttribute("data-state", "checked");
    });

    it("should move archived messages back to the inbox", async () => {
      const user = userEvent.setup();
      vi.mocked(moderateReceivedMessages).mockResolvedValueOnce(undefined);
      setup("/user/mailbox?tab=archived");
      const list = await screen.findByRole("list", { name: "Archived" });
      await user.click(within(list).getAllByRole("checkbox")[0]);
      await user.click(screen.getByRole("button", { name: /actions/i }));
      const items = await screen.findAllByRole("menuitem");
      // Un dossier ne propose pas d'y ranger ce qu'il contient.
      expect(items.map((item) => item.textContent)).toEqual([
        "Move back to the inbox",
        "Move the selection to the trash",
      ]);
      await user.click(items[0]);
      await answerConfirm(
        user,
        "Move the selected message back to the inbox?",
        "Move back to the inbox"
      );
      await waitFor(() =>
        expect(moderateReceivedMessages).toHaveBeenCalledWith({
          state: "read",
          messages: [read[0].id],
        })
      );
    });

    it("should offer to archive the messages of the trash", async () => {
      const user = userEvent.setup();
      setup("/user/mailbox?tab=deleted");
      const list = await screen.findByRole("list", { name: "Trash" });
      await user.click(within(list).getAllByRole("checkbox")[0]);
      await user.click(screen.getByRole("button", { name: /actions/i }));
      const items = await screen.findAllByRole("menuitem");
      expect(items.map((item) => item.textContent)).toEqual([
        "Move back to the inbox",
        "Archive the selection",
      ]);
    });

    it("should select every message of the page", async () => {
      const user = userEvent.setup();
      setup("/user/mailbox");
      await screen.findByRole("list", { name: "Inbox" });
      await user.click(screen.getByRole("button", { name: "Select all" }));
      const boxes = screen.getAllByRole("checkbox");
      boxes.forEach((box) =>
        expect(box).toHaveAttribute("data-state", "checked")
      );
      await user.click(screen.getByRole("button", { name: "Invert" }));
      boxes.forEach((box) =>
        expect(box).toHaveAttribute("data-state", "unchecked")
      );
    });

    it("should keep the actions disabled without a selection", async () => {
      setup("/user/mailbox");
      await screen.findByRole("list", { name: "Inbox" });
      expect(screen.getByRole("button", { name: /actions/i })).toBeDisabled();
    });

    it("should open the trash from the URL", async () => {
      vi.mocked(getReceivedMessages).mockResolvedValue({
        items: [],
        totalItems: 0,
        totalPages: 1,
      });
      setup("/user/mailbox?tab=deleted");
      expect(
        await screen.findByText("The trash is empty.")
      ).toBeInTheDocument();
      expect(getReceivedMessages).toHaveBeenCalledWith(
        { page: 1, itemsPerPage: 30, state: "deleted" },
        expect.any(AbortSignal)
      );
    });

    it("should show an error when the mailbox cannot be loaded", async () => {
      vi.mocked(getReceivedMessages).mockRejectedValue(
        makeAxiosError(500, "Server Error", {})
      );
      setup("/user/mailbox?tab=archived");
      expect(
        await screen.findByText("Error while loading the mailbox.")
      ).toBeInTheDocument();
    });
  });

  describe("MessageDetailPage", () => {
    it("should show the message and mark it read once", async () => {
      setup(`/user/mailbox/${message.id}`);
      expect(
        await screen.findByText("Are you free on Friday evening?")
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "bruno" })).toHaveAttribute(
        "href",
        `/public-profile/${bruno.userAccountId}`
      );
      await waitFor(() =>
        expect(changeReceivedMessageState).toHaveBeenCalledWith(message.id, {
          state: "read",
        })
      );
      expect(changeReceivedMessageState).toHaveBeenCalledTimes(1);
    });

    it("should link to the reply form", async () => {
      setup(`/user/mailbox/${message.id}`);
      expect(
        await screen.findByRole("link", { name: "Reply" })
      ).toHaveAttribute("href", `/user/mailbox/answer/${message.id}`);
    });

    it("should archive the message once confirmed", async () => {
      const user = userEvent.setup();
      setup(`/user/mailbox/${message.id}`);
      await user.click(await screen.findByRole("button", { name: "Archive" }));
      await answerConfirm(user, "Archive this message?", "Archive");
      await waitFor(() =>
        expect(changeReceivedMessageState).toHaveBeenCalledWith(message.id, {
          state: "archived",
        })
      );
      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith("Message archived.")
      );
    });

    it("should delete a message of the trash for good", async () => {
      const user = userEvent.setup();
      vi.mocked(getReceivedMessage).mockResolvedValue(deleted);
      vi.mocked(deleteReceivedMessage).mockResolvedValueOnce(undefined);
      const { router } = setup(`/user/mailbox/${deleted.id}`);
      await user.click(
        await screen.findByRole("button", { name: "Delete for good" })
      );
      await answerConfirm(
        user,
        /Delete this message for good\?/,
        "Delete for good"
      );
      await waitFor(() =>
        expect(deleteReceivedMessage).toHaveBeenCalledWith(deleted.id)
      );
      await waitFor(() =>
        expect(router.state.location.search).toBe("?tab=deleted")
      );
      expect(screen.queryByRole("link", { name: "Reply" })).toBeNull();
    });

    it("should show an error for an unknown message", async () => {
      vi.mocked(getReceivedMessage).mockRejectedValue(
        makeAxiosError(404, "Not Found", {})
      );
      setup("/user/mailbox/unknown");
      expect(
        await screen.findByText("Error while loading the message.")
      ).toBeInTheDocument();
    });
  });

  describe("MessageAddPage", () => {
    it("should look for the recipients in the member directory", async () => {
      setup("/user/mailbox/add");
      const list = await screen.findByRole("list", { name: "Members" });
      expect(
        within(list)
          .getAllByRole("button")
          .map((button) => button.textContent)
      ).toEqual(["Member", "bruno", "chloe"]);
      expect(getOtherMembers).toHaveBeenCalledWith(
        { q: "", page: 1, itemsPerPage: 10 },
        expect.any(AbortSignal)
      );
      expect(screen.getByText("No recipient chosen yet.")).toBeInTheDocument();
    });

    it("should search the recipients by username", async () => {
      const user = userEvent.setup();
      setup("/user/mailbox/add");
      await screen.findByRole("list", { name: "Members" });
      vi.mocked(getOtherMembers).mockResolvedValueOnce({
        items: [chloe],
        totalItems: 1,
        totalPages: 1,
      });
      await user.type(
        screen.getByRole("searchbox", { name: "Search a member" }),
        "chl"
      );
      await waitFor(() =>
        expect(getOtherMembers).toHaveBeenLastCalledWith(
          { q: "chl", page: 1, itemsPerPage: 10 },
          expect.any(AbortSignal)
        )
      );
    });

    it("should add and remove the chosen recipients", async () => {
      const user = userEvent.setup();
      setup("/user/mailbox/add");
      const list = await screen.findByRole("list", { name: "Members" });
      await user.click(within(list).getByRole("button", { name: "chloe" }));
      await user.click(within(list).getByRole("button", { name: "bruno" }));
      const chosen = screen.getByRole("list", { name: "Chosen recipients" });
      expect(
        within(chosen)
          .getAllByRole("listitem")
          .map((item) => item.textContent)
      ).toEqual(["chloe", "bruno"]);
      expect(
        within(list).getByRole("button", { name: "chloe" })
      ).toBeDisabled();
      await user.click(screen.getByRole("button", { name: "Remove chloe" }));
      expect(
        within(chosen)
          .getAllByRole("listitem")
          .map((item) => item.textContent)
      ).toEqual(["bruno"]);
      expect(within(list).getByRole("button", { name: "chloe" })).toBeEnabled();
    });

    it("should stop at eight recipients", async () => {
      const user = userEvent.setup();
      vi.mocked(getOtherMembers).mockResolvedValue({
        items: [...crowd, chloe],
        totalItems: 10,
        totalPages: 1,
      });
      setup("/user/mailbox/add");
      const list = await screen.findByRole("list", { name: "Members" });
      for (const member of crowd.slice(0, 8)) {
        await user.click(
          within(list).getByRole("button", { name: member.username! })
        );
      }
      expect(
        within(list).getByRole("button", { name: "member8" })
      ).toBeDisabled();
      expect(
        within(list).getByRole("button", { name: "chloe" })
      ).toBeDisabled();
    });

    it("should validate the form before sending", async () => {
      const user = userEvent.setup();
      setup("/user/mailbox/add");
      await user.click(
        await screen.findByRole("button", { name: /send the message/i })
      );
      expect(
        await screen.findByText("Choose at least one recipient.")
      ).toBeInTheDocument();
      expect(screen.getByText("The subject is required.")).toBeInTheDocument();
      expect(screen.getByText("The message is required.")).toBeInTheDocument();
      expect(sendMessage).not.toHaveBeenCalled();
    });

    it("should send the message to the chosen members", async () => {
      const user = userEvent.setup();
      vi.mocked(sendMessage).mockResolvedValueOnce(sent);
      const { router } = setup("/user/mailbox/add");
      await user.click(await screen.findByRole("button", { name: "chloe" }));
      await user.type(screen.getByLabelText("Subject"), "Hello there");
      await user.type(screen.getByLabelText("Message"), "Just saying hello.");
      await user.click(
        screen.getByRole("button", { name: /send the message/i })
      );
      await waitFor(() =>
        expect(sendMessage).toHaveBeenCalledWith({
          recipientIds: [chloe.userAccountId],
          subject: "Hello there",
          body: "Just saying hello.",
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Message sent.");
      await waitFor(() =>
        expect(router.state.location.pathname).toBe("/user/mailbox")
      );
    });

    it("should map the API violations onto the fields", async () => {
      const user = userEvent.setup();
      vi.mocked(sendMessage).mockRejectedValueOnce(
        makeValidationError422([
          { propertyPath: "subject", message: "Subject refused." },
        ])
      );
      setup("/user/mailbox/add");
      await user.click(await screen.findByRole("button", { name: "chloe" }));
      await user.type(screen.getByLabelText("Subject"), "Hello there");
      await user.type(screen.getByLabelText("Message"), "Just saying hello.");
      await user.click(
        screen.getByRole("button", { name: /send the message/i })
      );
      expect(await screen.findByText("Subject refused.")).toBeInTheDocument();
    });

    it("should preselect the member of the link", async () => {
      setup(`/user/mailbox/add?to=${bruno.userAccountId}`);
      const chosen = await screen.findByRole("list", {
        name: "Chosen recipients",
      });
      expect(within(chosen).getByText("bruno")).toBeInTheDocument();
      expect(getMember).toHaveBeenCalledWith(
        bruno.userAccountId,
        expect.any(AbortSignal)
      );
      const list = await screen.findByRole("list", { name: "Members" });
      expect(
        within(list).getByRole("button", { name: "bruno" })
      ).toBeDisabled();
    });

    it("should show an error when the directory cannot be loaded", async () => {
      vi.mocked(getOtherMembers).mockRejectedValue(new Error("Failed"));
      setup("/user/mailbox/add");
      expect(
        await screen.findByText("Error while loading the members.")
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Subject")).toBeInTheDocument();
    });

    it("should answer the sender with the subject of the message", async () => {
      setup(`/user/mailbox/answer/${message.id}`);
      const chosen = await screen.findByRole("list", {
        name: "Chosen recipients",
      });
      expect(within(chosen).getByText("bruno")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Remove bruno" })).toBeNull();
      expect(screen.queryByRole("list", { name: "Members" })).toBeNull();
      expect(screen.getByLabelText("Subject")).toHaveValue(
        "RE: Dinner on Friday"
      );
      expect(within(breadcrumb()).getByText("Reply")).toBeInTheDocument();
    });

    it("should preview the message", async () => {
      const user = userEvent.setup();
      setup(`/user/mailbox/answer/${message.id}`);
      await user.type(
        await screen.findByLabelText("Message"),
        "Yes, see you there."
      );
      await user.click(screen.getByRole("button", { name: "Preview" }));
      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText("Yes, see you there.")
      ).toBeInTheDocument();
      expect(
        within(dialog).getByText("RE: Dinner on Friday")
      ).toBeInTheDocument();
      expect(
        within(dialog).getByRole("link", { name: "anna" })
      ).toBeInTheDocument();
    });
  });
});
