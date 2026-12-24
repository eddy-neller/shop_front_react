import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawPartner from "@/features/Partner/__tests__/fixtures/partner.json";
import rawPartners from "@/features/Partner/__tests__/fixtures/partners.json";
import { partnerKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/Partner/lib/api/partners", () => ({
  getPartners: vi.fn(),
  getPartner: vi.fn(),
  addPartner: vi.fn(),
  incrementPartnerClick: vi.fn(),
  uploadPartnerImage: vi.fn(),
}));
import {
  getPartners,
  getPartner,
  addPartner,
  incrementPartnerClick,
  uploadPartnerImage,
} from "@/features/Partner/lib/api/partners";
import {
  usePartners,
  usePartner,
  useAddPartner,
  usePartnerClick,
  useUploadPartnerImage,
} from "@/features/Partner/hooks/usePartners";
const page = { items: rawPartners, totalItems: 1, totalPages: 1 };
const payload = {
  title: rawPartner.title,
  url: rawPartner.url,
  description: { en: rawPartner.description },
  userAccountId: "user-a",
};

describe("usePartners", () => {
  const setup = (queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => usePartners(2), queryClient });
  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(null);
  });
  it("should fetch published partners anonymously under the public key", async () => {
    vi.mocked(getPartners).mockResolvedValueOnce(page);
    const { result, queryClient } = setup();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const params = {
      page: 2,
      itemsPerPage: 6,
      order: { nbClic: "desc" as const },
      published: true,
    };
    expect(getPartners).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    expect(
      queryClient.getQueryData(partnerKeys.partners(undefined, params))
    ).toEqual(page);
  });
  it("should expose loading errors", async () => {
    vi.mocked(getPartners).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
  it("should not expose another account's pending proposals", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-a",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getPartners).mockResolvedValueOnce(page);
    const first = setup(client);
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-b",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getPartners).mockResolvedValueOnce({ ...page, items: [] });
    const second = setup(client);
    expect(second.result.current.data).toBeUndefined();
    await waitFor(() => expect(second.result.current.data?.items).toEqual([]));
    second.unmount();
    vi.mocked(useAuthUser).mockReturnValue(null);
    const visitor = setup(client);
    expect(visitor.result.current.data).toBeUndefined();
    visitor.unmount();
    client.clear();
  });
});
describe("usePartner", () => {
  const setup = (
    id: string | undefined = rawPartner.id,
    queryClient?: QueryClient
  ) => renderHookTest({ useHook: () => usePartner(id), queryClient });
  it("should load a detail under the account key", async () => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-a",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getPartner).mockResolvedValueOnce(rawPartner);
    const { result, queryClient } = setup();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(
      queryClient.getQueryData(partnerKeys.partner("user-a", rawPartner.id))
    ).toEqual(rawPartner);
  });
  it("should not fetch without an id", () => {
    const { result } = renderHookTest({ useHook: () => usePartner(undefined) });
    expect(result.current.fetchStatus).toBe("idle");
    expect(getPartner).not.toHaveBeenCalled();
  });
  it("should not reuse an owner's private detail for another account", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    client.setQueryData(partnerKeys.partner("user-a", rawPartner.id), {
      ...rawPartner,
      published: false,
    });
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-b",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getPartner).mockRejectedValueOnce(new Error("Not found"));
    const { result } = setup(rawPartner.id, client);
    expect(result.current.data).toBeUndefined();
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
    client.clear();
  });
});
describe("useAddPartner", () => {
  const setup = () => renderHookTest({ useHook: () => useAddPartner() });
  it("should submit and refresh the current reader's lists", async () => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-a",
      roles: ["ROLE_USER"],
    });
    vi.mocked(addPartner).mockResolvedValueOnce(rawPartner);
    const { result, queryClient } = setup();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate(payload);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(addPartner).toHaveBeenCalledWith(payload);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: partnerKeys.viewer("user-a"),
    });
  });
  it("should expose submission errors", async () => {
    vi.mocked(addPartner).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();
    result.current.mutate(payload);
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
describe("useUploadPartnerImage", () => {
  const image = {
    id: rawPartner.id,
    imageFile: new File(["png"], "partner.png", { type: "image/png" }),
  };
  const setup = () =>
    renderHookTest({ useHook: () => useUploadPartnerImage() });
  it("should send the image and refresh the current reader's partners", async () => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: "user-a",
      roles: ["ROLE_USER"],
    });
    vi.mocked(uploadPartnerImage).mockResolvedValueOnce(rawPartner);
    const { result, queryClient } = setup();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate(image);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(uploadPartnerImage).toHaveBeenCalledWith(image.id, image.imageFile);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: partnerKeys.viewer("user-a"),
    });
  });
  it("should expose upload errors", async () => {
    vi.mocked(uploadPartnerImage).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();
    result.current.mutate(image);
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
describe("usePartnerClick", () => {
  const setup = () =>
    renderHookTest({ useHook: () => usePartnerClick(rawPartner.id) });
  it("should count a click and refresh all partner counters", async () => {
    vi.mocked(incrementPartnerClick).mockResolvedValueOnce(undefined);
    const { result, queryClient } = setup();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    result.current.mutate();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(incrementPartnerClick).toHaveBeenCalledWith(rawPartner.id);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: partnerKeys.all });
  });
});
