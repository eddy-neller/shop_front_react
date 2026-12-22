import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import rawOtherMember from "@/features/User/__tests__/fixtures/member-other.json";
import type { CommunityMember } from "@/features/User/types/member";
import { memberKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/User/lib/api/member", () => ({
  getOtherMembers: vi.fn(),
}));
import { getOtherMembers } from "@/features/User/lib/api/member";
import { useOtherMembers } from "@/features/User/hooks/useMember";

const viewer = rawMember as CommunityMember;
const bruno = rawOtherMember as CommunityMember;
const page = { items: [bruno], totalItems: 1, totalPages: 1 };
const params = { q: "bru", page: 1, itemsPerPage: 10 };

describe("useOtherMembers", () => {
  const setup = () =>
    renderHookTest({ useHook: () => useOtherMembers(params) });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: viewer.userAccountId,
      roles: ["ROLE_USER"],
    });
  });

  it("should load the directory under the viewer and the search", async () => {
    vi.mocked(getOtherMembers).mockResolvedValueOnce(page);
    const { result, queryClient } = setup();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(page);
    expect(getOtherMembers).toHaveBeenCalledWith(
      params,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(memberKeys.others(viewer.userAccountId, params))
    ).toEqual(page);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getOtherMembers).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch without a signed-in account", () => {
    vi.mocked(useAuthUser).mockReturnValue(null);
    const { result } = setup();

    expect(result.current.fetchStatus).toBe("idle");
    expect(getOtherMembers).not.toHaveBeenCalled();
  });

  // Chaque lecteur est exclu de son propre annuaire : un autre compte, sur le
  // même QueryClient, doit relire le sien et jamais servir le cache du premier.
  it("should not serve another account's directory after re-login", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const brunoPage = { items: [viewer], totalItems: 1, totalPages: 1 };

    vi.mocked(getOtherMembers).mockResolvedValueOnce(page);
    const first = renderHookTest({
      useHook: () => useOtherMembers(params),
      queryClient,
    });
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    expect(first.result.current.data).toEqual(page);

    vi.mocked(useAuthUser).mockReturnValue({
      id: bruno.userAccountId,
      roles: ["ROLE_USER"],
    });
    vi.mocked(getOtherMembers).mockResolvedValueOnce(brunoPage);
    const second = renderHookTest({
      useHook: () => useOtherMembers(params),
      queryClient,
    });
    await waitFor(() => expect(second.result.current.isSuccess).toBe(true));

    expect(second.result.current.data).toEqual(brunoPage);
    expect(getOtherMembers).toHaveBeenCalledTimes(2);
  });
});
