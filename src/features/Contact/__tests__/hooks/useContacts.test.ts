import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawContacts from "@/features/Contact/__tests__/fixtures/contacts.json";
import rawReceived from "@/features/Contact/__tests__/fixtures/contacts-received.json";
import type { Contact, ContactTab } from "@/features/Contact/types/contact";
import { createQueryClient } from "@/lib/api/queryClient";
import { contactKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/Contact/lib/api/contacts", () => ({
  getContacts: vi.fn(),
  getReceivedContacts: vi.fn(),
  getSentContacts: vi.fn(),
  getReceivedContactCount: vi.fn(),
  addContact: vi.fn(),
  answerContact: vi.fn(),
  deleteContact: vi.fn(),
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
import {
  CONTACT_COUNT_INTERVAL,
  CONTACTS_PER_PAGE,
  useAddContact,
  useAnswerContact,
  useContacts,
  useDeleteContact,
  useReceivedContactCount,
} from "@/features/Contact/hooks/useContacts";

const contacts = rawContacts as Contact[];
const received = rawReceived as Contact[];
const page = { items: contacts, totalItems: 2, totalPages: 1 };
const member = { id: "user-a", roles: ["ROLE_USER"] };

describe("useContacts", () => {
  const setup = (tab: ContactTab, queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => useContacts(tab, 2), queryClient });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(member);
  });

  it("should read the requests again each time the list is opened", async () => {
    vi.mocked(getReceivedContacts).mockResolvedValue(page);
    const queryClient = createQueryClient();

    const first = setup("received", queryClient);
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();
    setup("received", queryClient);

    await waitFor(() => expect(getReceivedContacts).toHaveBeenCalledTimes(2));
  });

  it("should load the accepted contacts under the account key", async () => {
    vi.mocked(getContacts).mockResolvedValueOnce(page);
    const { result, queryClient } = setup("accepted");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const params = { page: 2, itemsPerPage: CONTACTS_PER_PAGE };
    expect(getContacts).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    expect(
      queryClient.getQueryData(contactKeys.list("user-a", "accepted", params))
    ).toEqual(page);
  });

  it("should load only the received requests awaiting an answer", async () => {
    vi.mocked(getReceivedContacts).mockResolvedValueOnce({
      items: received,
      totalItems: 1,
      totalPages: 1,
    });
    const { result } = setup("received");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getReceivedContacts).toHaveBeenCalledWith(
      { page: 2, itemsPerPage: CONTACTS_PER_PAGE, state: "asked" },
      expect.any(AbortSignal)
    );
  });

  it("should load only the sent requests still open", async () => {
    vi.mocked(getSentContacts).mockResolvedValueOnce(page);
    const { result } = setup("sent");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getSentContacts).toHaveBeenCalledWith(
      {
        page: 2,
        itemsPerPage: CONTACTS_PER_PAGE,
        state: ["asked", "ignored"],
      },
      expect.any(AbortSignal)
    );
  });

  it("should not fetch for a visitor", () => {
    vi.mocked(useAuthUser).mockReturnValue(null);
    expect(setup("accepted").result.current.fetchStatus).toBe("idle");
    expect(getContacts).not.toHaveBeenCalled();
  });

  it("should expose loading errors", async () => {
    vi.mocked(getContacts).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup("accepted");
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not serve one account's contacts to another", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    vi.mocked(getContacts).mockResolvedValueOnce(page);
    const first = setup("accepted", client);
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();

    vi.mocked(useAuthUser).mockReturnValue({ id: "user-b", roles: [] });
    vi.mocked(getContacts).mockRejectedValueOnce(new Error("Failed"));
    const second = setup("accepted", client);
    expect(second.result.current.data).toBeUndefined();
    await waitFor(() => expect(second.result.current.isError).toBe(true));
    expect(getContacts).toHaveBeenCalledTimes(2);
    client.clear();
  });
});

describe("useReceivedContactCount", () => {
  it("should count the pending requests and poll them", async () => {
    vi.mocked(useAuthUser).mockReturnValue(member);
    vi.mocked(getReceivedContactCount).mockResolvedValueOnce(3);
    const { result, queryClient } = renderHookTest({
      useHook: () => useReceivedContactCount(),
    });
    await waitFor(() => expect(result.current.data).toBe(3));
    const query = queryClient
      .getQueryCache()
      .find({ queryKey: contactKeys.receivedCount("user-a") });
    expect(query?.options).toEqual(
      expect.objectContaining({ refetchInterval: CONTACT_COUNT_INTERVAL })
    );
  });

  it("should not fetch for a visitor", () => {
    vi.mocked(useAuthUser).mockReturnValue(null);
    const { result } = renderHookTest({
      useHook: () => useReceivedContactCount(),
    });
    expect(result.current.fetchStatus).toBe("idle");
  });
});

describe("contact mutations", () => {
  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(member);
  });

  it("should send a request and refresh the address book", async () => {
    vi.mocked(addContact).mockResolvedValueOnce(received[0]);
    const { result, queryClient } = renderHookTest({
      useHook: () => useAddContact(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate({ recipientId: "b2000000" });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(addContact).toHaveBeenCalledWith({ recipientId: "b2000000" });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: contactKeys.mine("user-a"),
    });
  });

  it("should answer a request and refresh the address book", async () => {
    vi.mocked(answerContact).mockResolvedValueOnce(contacts[0]);
    const { result, queryClient } = renderHookTest({
      useHook: () => useAnswerContact(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate({ id: "id-1", payload: { state: "accepted" } });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(answerContact).toHaveBeenCalledWith("id-1", { state: "accepted" });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: contactKeys.mine("user-a"),
    });
  });

  it("should delete a contact and refresh the address book", async () => {
    vi.mocked(deleteContact).mockResolvedValueOnce(undefined);
    const { result, queryClient } = renderHookTest({
      useHook: () => useDeleteContact(),
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate("id-1");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteContact).toHaveBeenCalledWith("id-1");
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: contactKeys.mine("user-a"),
    });
  });

  it("should expose a failed deletion", async () => {
    vi.mocked(deleteContact).mockRejectedValueOnce(new Error("Forbidden"));
    const { result } = renderHookTest({ useHook: () => useDeleteContact() });
    result.current.mutate("id-1");
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
