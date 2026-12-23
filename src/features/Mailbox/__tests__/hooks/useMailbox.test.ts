import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawInbox from "@/features/Mailbox/__tests__/fixtures/messages-inbox.json";
import rawRead from "@/features/Mailbox/__tests__/fixtures/messages-read.json";
import rawMessage from "@/features/Mailbox/__tests__/fixtures/message.json";
import rawSent from "@/features/Mailbox/__tests__/fixtures/sent-message.json";
import type {
  ReceivedMessage,
  SentMessage,
} from "@/features/Mailbox/types/mailbox";
import { createQueryClient } from "@/lib/api/queryClient";
import { mailboxKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/Mailbox/lib/api/mailbox", () => ({
  getReceivedMessages: vi.fn(),
  getReceivedMessage: vi.fn(),
  getReceivedMessageCount: vi.fn(),
  changeReceivedMessageState: vi.fn(),
  moderateReceivedMessages: vi.fn(),
  deleteReceivedMessage: vi.fn(),
  sendMessage: vi.fn(),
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
import {
  MAILBOX_COUNT_INTERVAL,
  MESSAGES_PER_PAGE,
  useChangeMessageState,
  useDeleteMessage,
  useMailboxMessages,
  useModerateMessages,
  useReceivedMessage,
  useSendMessage,
  useUnreadMessageCount,
} from "@/features/Mailbox/hooks/useMailbox";

const inbox = rawInbox as ReceivedMessage[];
const read = rawRead as ReceivedMessage[];
const message = rawMessage as ReceivedMessage;
const sent = rawSent as SentMessage;
const member = { id: "user-a", roles: ["ROLE_USER"] };

const pageOf = (items: ReceivedMessage[], totalPages = 1) => ({
  items,
  totalItems: items.length,
  totalPages,
});

describe("useMailboxMessages", () => {
  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(member);
  });

  it("should list the unread and read messages of the inbox in one page", async () => {
    vi.mocked(getReceivedMessages).mockResolvedValueOnce(pageOf(inbox, 3));
    const { result } = renderHookTest({
      useHook: () => useMailboxMessages("inbox", 1),
    });
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.items).toEqual(inbox);
    expect(result.current.totalPages).toBe(3);
    expect(getReceivedMessages).toHaveBeenCalledTimes(1);
    expect(getReceivedMessages).toHaveBeenCalledWith(
      {
        page: 1,
        itemsPerPage: MESSAGES_PER_PAGE,
        state: ["unread", "read"],
      },
      expect.any(AbortSignal)
    );
  });

  it("should read the inbox again each time it is opened", async () => {
    vi.mocked(getReceivedMessages).mockResolvedValue(pageOf(inbox));
    const queryClient = createQueryClient();
    const open = () =>
      renderHookTest({
        useHook: () => useMailboxMessages("inbox", 1),
        queryClient,
      });

    const first = open();
    await waitFor(() => expect(first.result.current.isPending).toBe(false));
    first.unmount();
    open();

    await waitFor(() => expect(getReceivedMessages).toHaveBeenCalledTimes(2));
  });

  it("should keep both states on the next inbox pages", async () => {
    vi.mocked(getReceivedMessages).mockResolvedValueOnce(pageOf(read, 3));
    const { result } = renderHookTest({
      useHook: () => useMailboxMessages("inbox", 2),
    });
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.items).toEqual(read);
    expect(getReceivedMessages).toHaveBeenCalledWith(
      {
        page: 2,
        itemsPerPage: MESSAGES_PER_PAGE,
        state: ["unread", "read"],
      },
      expect.any(AbortSignal)
    );
  });

  it("should list the archived messages of their tab", async () => {
    vi.mocked(getReceivedMessages).mockResolvedValueOnce(pageOf(read));
    const { result } = renderHookTest({
      useHook: () => useMailboxMessages("archived", 1),
    });
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(getReceivedMessages).toHaveBeenCalledWith(
      { page: 1, itemsPerPage: MESSAGES_PER_PAGE, state: "archived" },
      expect.any(AbortSignal)
    );
  });

  it("should expose loading errors", async () => {
    vi.mocked(getReceivedMessages).mockRejectedValue(new Error("Failed"));
    const { result } = renderHookTest({
      useHook: () => useMailboxMessages("deleted", 1),
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch for a visitor", () => {
    vi.mocked(useAuthUser).mockReturnValue(null);
    renderHookTest({ useHook: () => useMailboxMessages("inbox", 1) });
    expect(getReceivedMessages).not.toHaveBeenCalled();
  });

  it("should not serve one account's mailbox to another", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    vi.mocked(getReceivedMessages).mockResolvedValueOnce(pageOf(read));
    const first = renderHookTest({
      useHook: () => useMailboxMessages("archived", 1),
      queryClient: client,
    });
    await waitFor(() => expect(first.result.current.isPending).toBe(false));
    first.unmount();

    vi.mocked(useAuthUser).mockReturnValue({ id: "user-b", roles: [] });
    vi.mocked(getReceivedMessages).mockRejectedValueOnce(new Error("Failed"));
    const second = renderHookTest({
      useHook: () => useMailboxMessages("archived", 1),
      queryClient: client,
    });
    expect(second.result.current.items).toEqual([]);
    await waitFor(() => expect(second.result.current.isError).toBe(true));
    client.clear();
  });
});

describe("useReceivedMessage", () => {
  it("should load a message under the account key", async () => {
    vi.mocked(useAuthUser).mockReturnValue(member);
    vi.mocked(getReceivedMessage).mockResolvedValueOnce(message);
    const { result, queryClient } = renderHookTest({
      useHook: () => useReceivedMessage(message.id),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(
      queryClient.getQueryData(mailboxKeys.message("user-a", message.id))
    ).toEqual(message);
  });

  it("should not fetch without an id", () => {
    vi.mocked(useAuthUser).mockReturnValue(member);
    const { result } = renderHookTest({
      useHook: () => useReceivedMessage(undefined),
    });
    expect(result.current.fetchStatus).toBe("idle");
  });
});

describe("useUnreadMessageCount", () => {
  it("should count the unread messages and poll them", async () => {
    vi.mocked(useAuthUser).mockReturnValue(member);
    vi.mocked(getReceivedMessageCount).mockResolvedValueOnce(4);
    const { result, queryClient } = renderHookTest({
      useHook: () => useUnreadMessageCount(),
    });
    await waitFor(() => expect(result.current.data).toBe(4));
    expect(getReceivedMessageCount).toHaveBeenCalledWith(
      "unread",
      expect.any(AbortSignal)
    );
    const query = queryClient
      .getQueryCache()
      .find({ queryKey: mailboxKeys.count("user-a", "unread") });
    expect(query?.options).toEqual(
      expect.objectContaining({ refetchInterval: MAILBOX_COUNT_INTERVAL })
    );
  });
});

describe("mailbox mutations", () => {
  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(member);
  });

  const expectMailboxRefresh = (invalidate: ReturnType<typeof vi.spyOn>) =>
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: mailboxKeys.mine("user-a"),
    });

  it("should change the state of a message", async () => {
    vi.mocked(changeReceivedMessageState).mockResolvedValueOnce(message);
    const { result, queryClient } = renderHookTest({
      useHook: () => useChangeMessageState(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate({ id: message.id, state: "archived" });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(changeReceivedMessageState).toHaveBeenCalledWith(message.id, {
      state: "archived",
    });
    expectMailboxRefresh(invalidate);
  });

  it("should moderate several messages", async () => {
    vi.mocked(moderateReceivedMessages).mockResolvedValueOnce(undefined);
    const { result, queryClient } = renderHookTest({
      useHook: () => useModerateMessages(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const payload = { state: "read" as const, messages: ["a", "b"] };
    result.current.mutate(payload);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(moderateReceivedMessages).toHaveBeenCalledWith(payload);
    expectMailboxRefresh(invalidate);
  });

  it("should delete a message for good without reading it again", async () => {
    vi.mocked(deleteReceivedMessage).mockResolvedValueOnce(undefined);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    const deletedKey = mailboxKeys.message("user-a", message.id);
    const countKey = mailboxKeys.count("user-a", "unread");
    client.setQueryData(deletedKey, message);
    client.setQueryData(countKey, 1);
    const { result } = renderHookTest({
      useHook: () => useDeleteMessage(),
      queryClient: client,
    });
    result.current.mutate(message.id);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteReceivedMessage).toHaveBeenCalledWith(message.id);
    expect(client.getQueryState(countKey)?.isInvalidated).toBe(true);
    // Sa page, encore ouverte, ne le relit pas (404).
    expect(client.getQueryState(deletedKey)?.isInvalidated).toBe(false);
  });

  it("should send a message", async () => {
    vi.mocked(sendMessage).mockResolvedValueOnce(sent);
    const { result, queryClient } = renderHookTest({
      useHook: () => useSendMessage(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const payload = {
      recipientIds: ["b2"],
      subject: sent.subject,
      body: sent.body,
    };
    result.current.mutate(payload);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(sendMessage).toHaveBeenCalledWith(payload);
    expectMailboxRefresh(invalidate);
  });

  it("should expose a failed sending", async () => {
    vi.mocked(sendMessage).mockRejectedValueOnce(new Error("Full"));
    const { result } = renderHookTest({ useHook: () => useSendMessage() });
    result.current.mutate({ recipientIds: ["b2"], subject: "x", body: "y" });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
