import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  useAuthUser,
  useIsAuthenticated,
} from "@/features/Auth/hooks/useAuthSession";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { answerConfirm } from "@/lib/utils/tests/base-tests";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawContacts from "@/features/Contact/__tests__/fixtures/contacts.json";
import rawReceived from "@/features/Contact/__tests__/fixtures/contacts-received.json";
import rawSent from "@/features/Contact/__tests__/fixtures/contacts-sent.json";
import rawOtherMember from "@/features/User/__tests__/fixtures/member-other.json";
import rawAnonymousMember from "@/features/User/__tests__/fixtures/member-anonymous.json";
import userMember from "@/features/User/__tests__/fixtures/user-member.json";
import type { Contact } from "@/features/Contact/types/contact";
import type { CommunityMember } from "@/features/User/types/member";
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
  addContact,
  answerContact,
  deleteContact,
  getContacts,
  getReceivedContactCount,
  getReceivedContacts,
  getSentContacts,
} from "@/features/Contact/lib/api/contacts";
import { getMember, getOtherMembers } from "@/features/User/lib/api/member";

const contacts = rawContacts as Contact[];
const received = rawReceived as Contact[];
const sent = rawSent as Contact[];
// Un autre membre qu'anna, l'utilisateur connecté.
const bruno = rawOtherMember as CommunityMember;
// Un membre dont le pseudo n'est pas encore arrivé.
const anonymous = rawAnonymousMember as CommunityMember;

describe("Contact pages", () => {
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
    vi.mocked(getContacts).mockResolvedValue({
      items: contacts,
      totalItems: 2,
      totalPages: 1,
    });
    vi.mocked(getReceivedContacts).mockResolvedValue({
      items: received,
      totalItems: 1,
      totalPages: 1,
    });
    vi.mocked(getSentContacts).mockResolvedValue({
      items: sent,
      totalItems: 3,
      totalPages: 1,
    });
    vi.mocked(getReceivedContactCount).mockResolvedValue(1);
    vi.mocked(getMember).mockResolvedValue(bruno);
    vi.mocked(getOtherMembers).mockResolvedValue({
      items: [anonymous, bruno],
      totalItems: 2,
      totalPages: 1,
    });
  });

  afterEach(() => {
    rendered?.queryClient.clear();
  });

  describe("ContactHomePage", () => {
    it("should render the title and the breadcrumb", async () => {
      setup("/user/contact");
      await waitFor(() =>
        expect(document.title).toBe("E.N Develop - Contacts")
      );
      expect(
        within(breadcrumb()).getByRole("link", { name: "Dashboard" })
      ).toHaveAttribute("href", "/user");
      expect(within(breadcrumb()).getByText("Contacts")).toBeInTheDocument();
    });

    it("should link to the page that adds a contact", async () => {
      setup("/user/contact");
      expect(
        await screen.findByRole("link", { name: "Add a contact" })
      ).toHaveAttribute("href", "/user/contact/add");
    });

    it("should show the other member of each accepted contact", async () => {
      setup("/user/contact");
      const list = await screen.findByRole("list", { name: "My contacts" });
      expect(within(list).getByRole("link", { name: "bruno" })).toHaveAttribute(
        "href",
        "/public-profile/b2000000-0000-4000-8000-000000000002"
      );
      expect(
        within(list).getByRole("link", { name: "chloe" })
      ).toBeInTheDocument();
      expect(within(list).queryByText("anna")).not.toBeInTheDocument();
    });

    it("should show the pending count in the header", async () => {
      setup("/user/contact");
      expect(
        await screen.findByRole("link", {
          name: "Contacts: 1 pending request",
        })
      ).toHaveAttribute("href", "/user/contact?tab=received");
    });

    it("should open the tab kept in the URL", async () => {
      setup("/user/contact?tab=received");
      const list = await screen.findByRole("list", {
        name: "Received requests",
      });
      expect(within(list).getByText("david")).toBeInTheDocument();
      expect(
        screen.getByRole("tab", { name: /received requests/i })
      ).toHaveAttribute("aria-selected", "true");
    });

    it("should go to the last page of the tab when the requested one is past the end", async () => {
      vi.mocked(getReceivedContacts).mockResolvedValue({
        items: received,
        totalItems: 13,
        totalPages: 3,
      });
      const { router } = setup("/user/contact?tab=received&page=9");
      await waitFor(() =>
        expect(router.state.location.search).toBe("?tab=received&page=3")
      );
    });

    it("should switch tab through the URL", async () => {
      const user = userEvent.setup();
      vi.mocked(getContacts).mockResolvedValue({
        items: contacts,
        totalItems: 14,
        totalPages: 2,
      });
      const { router } = setup("/user/contact?page=2");
      await screen.findByRole("list", { name: "My contacts" });
      await user.click(screen.getByRole("tab", { name: /sent requests/i }));
      await screen.findByRole("list", { name: "Sent requests" });
      expect(router.state.location.search).toBe("?tab=sent");
    });

    it("should mark ignored requests as pending for their author", async () => {
      setup("/user/contact?tab=sent");
      const list = await screen.findByRole("list", { name: "Sent requests" });
      expect(within(list).getAllByText("Pending")).toHaveLength(2);
      expect(within(list).getByText("Accepted")).toBeInTheDocument();
    });

    it("should offer to cancel only the requests not yet accepted", async () => {
      setup("/user/contact?tab=sent");
      const list = await screen.findByRole("list", { name: "Sent requests" });
      expect(
        within(list).getByRole("button", { name: "Cancel the request to emma" })
      ).toBeInTheDocument();
      expect(
        within(list).queryByRole("button", {
          name: /cancel the request to bruno/i,
        })
      ).not.toBeInTheDocument();
      expect(
        within(list).getAllByRole("button", { name: /cancel the request/i })
      ).toHaveLength(2);
    });

    it("should accept a received request once confirmed", async () => {
      const user = userEvent.setup();
      vi.mocked(answerContact).mockResolvedValueOnce(received[0]);
      setup("/user/contact?tab=received");
      await user.click(
        await screen.findByRole("button", {
          name: "Accept the request from david",
        })
      );
      await answerConfirm(
        user,
        "Accept the contact request from david?",
        "Accept"
      );
      await waitFor(() =>
        expect(answerContact).toHaveBeenCalledWith(received[0].id, {
          state: "accepted",
        })
      );
      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith("Contact accepted.")
      );
    });

    it("should ignore a received request", async () => {
      const user = userEvent.setup();
      vi.mocked(answerContact).mockResolvedValueOnce(received[0]);
      setup("/user/contact?tab=received");
      await user.click(
        await screen.findByRole("button", {
          name: "Ignore the request from david",
        })
      );
      await answerConfirm(
        user,
        "Ignore the contact request from david?",
        "Ignore"
      );
      await waitFor(() =>
        expect(answerContact).toHaveBeenCalledWith(received[0].id, {
          state: "ignored",
        })
      );
    });

    it("should do nothing when the confirmation is declined", async () => {
      const user = userEvent.setup();
      setup("/user/contact");
      await user.click(
        await screen.findByRole("button", {
          name: "Remove bruno from your contacts",
        })
      );
      await answerConfirm(user, "Remove bruno from your contacts?", "Cancel");
      await waitFor(() =>
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
      );
      expect(deleteContact).not.toHaveBeenCalled();
    });

    it("should remove a contact and report a failure", async () => {
      const user = userEvent.setup();
      vi.mocked(deleteContact).mockRejectedValueOnce(
        makeAxiosError(500, "Server Error", {})
      );
      setup("/user/contact");
      await user.click(
        await screen.findByRole("button", {
          name: "Remove bruno from your contacts",
        })
      );
      await answerConfirm(user, "Remove bruno from your contacts?", "Remove");
      await waitFor(() =>
        expect(deleteContact).toHaveBeenCalledWith(contacts[0].id)
      );
      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith(
          "Could not remove this contact."
        )
      );
    });

    it("should say when a tab is empty", async () => {
      vi.mocked(getReceivedContacts).mockResolvedValueOnce({
        items: [],
        totalItems: 0,
        totalPages: 1,
      });
      setup("/user/contact?tab=received");
      expect(
        await screen.findByText("No pending request.")
      ).toBeInTheDocument();
    });

    it("should show an error when the contacts cannot be loaded", async () => {
      vi.mocked(getContacts).mockRejectedValueOnce(
        makeAxiosError(500, "Server Error", {})
      );
      setup("/user/contact");
      expect(
        await screen.findByText("Error while loading the contacts.")
      ).toBeInTheDocument();
    });
  });

  describe("ContactAddPage", () => {
    it("should render the breadcrumb", async () => {
      setup(`/user/contact/add?member=${bruno.userAccountId}`);
      await waitFor(() =>
        expect(document.title).toBe("E.N Develop - New contact")
      );
      expect(
        within(breadcrumb()).getByRole("link", { name: "Contacts" })
      ).toHaveAttribute("href", "/user/contact");
    });

    it("should send a request to the member of the URL", async () => {
      const user = userEvent.setup();
      vi.mocked(addContact).mockResolvedValueOnce(sent[0]);
      const { router } = setup(
        `/user/contact/add?member=${bruno.userAccountId}`
      );
      expect(
        await screen.findByText("Send a contact request to bruno?")
      ).toBeInTheDocument();
      await user.click(
        screen.getByRole("button", { name: /send the request/i })
      );
      await waitFor(() =>
        expect(addContact).toHaveBeenCalledWith({
          recipientId: bruno.userAccountId,
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Contact request sent.");
      await waitFor(() =>
        expect(router.state.location.search).toBe("?tab=sent")
      );
    });

    it("should report a refused request", async () => {
      const user = userEvent.setup();
      vi.mocked(addContact).mockRejectedValueOnce(
        makeAxiosError(409, "Conflict", {})
      );
      setup(`/user/contact/add?member=${bruno.userAccountId}`);
      await user.click(
        await screen.findByRole("button", { name: /send the request/i })
      );
      await waitFor(() => expect(toast.error).toHaveBeenCalled());
    });

    it("should list the members to pick from without one", async () => {
      setup("/user/contact/add");
      const list = await screen.findByRole("list", { name: "Members" });
      expect(
        within(list)
          .getAllByRole("button")
          .map((button) => button.textContent)
      ).toEqual(["Member", "bruno"]);
      expect(getOtherMembers).toHaveBeenCalledWith(
        { q: "", page: 1, itemsPerPage: 10 },
        expect.any(AbortSignal)
      );
      expect(getMember).not.toHaveBeenCalled();
    });

    it("should ask to confirm the picked member", async () => {
      const user = userEvent.setup();
      const { router } = setup("/user/contact/add");
      await user.click(await screen.findByRole("button", { name: "bruno" }));
      expect(router.state.location.search).toBe(
        `?member=${bruno.userAccountId}`
      );
      expect(
        await screen.findByText("Send a contact request to bruno?")
      ).toBeInTheDocument();
    });

    it("should search the members by username", async () => {
      const user = userEvent.setup();
      setup("/user/contact/add");
      await screen.findByRole("list", { name: "Members" });
      vi.mocked(getOtherMembers).mockResolvedValueOnce({
        items: [],
        totalItems: 0,
        totalPages: 0,
      });
      await user.type(
        screen.getByRole("searchbox", { name: "Search a member" }),
        " zo "
      );
      expect(
        await screen.findByText("No member matches this search.")
      ).toBeInTheDocument();
      expect(getOtherMembers).toHaveBeenLastCalledWith(
        { q: "zo", page: 1, itemsPerPage: 10 },
        expect.any(AbortSignal)
      );
      expect(getOtherMembers).not.toHaveBeenCalledWith(
        expect.objectContaining({ q: "z" }),
        expect.any(AbortSignal)
      );
    });

    it("should ask to refine a search with more members", async () => {
      vi.mocked(getOtherMembers).mockResolvedValue({
        items: [anonymous, bruno],
        totalItems: 13,
        totalPages: 7,
      });
      setup("/user/contact/add");
      expect(
        await screen.findByText("11 more members: refine the search.")
      ).toBeInTheDocument();
    });

    it("should say when there is no other member", async () => {
      vi.mocked(getOtherMembers).mockResolvedValue({
        items: [],
        totalItems: 0,
        totalPages: 0,
      });
      setup("/user/contact/add");
      expect(
        await screen.findByText("No other member yet.")
      ).toBeInTheDocument();
    });

    it("should report a directory that fails to load", async () => {
      vi.mocked(getOtherMembers).mockRejectedValue(new Error("Failed"));
      setup("/user/contact/add");
      expect(
        await screen.findByText("Error while loading the members.")
      ).toBeInTheDocument();
    });

    it("should refuse to add oneself", async () => {
      setup(`/user/contact/add?member=${userMember.id}`);
      expect(
        await screen.findByText("You cannot add yourself.")
      ).toBeInTheDocument();
    });

    it("should say when the member does not exist", async () => {
      vi.mocked(getMember).mockRejectedValueOnce(
        makeAxiosError(404, "Not Found", {})
      );
      setup("/user/contact/add?member=unknown");
      expect(
        await screen.findByText("This member does not exist.")
      ).toBeInTheDocument();
    });
  });
});
