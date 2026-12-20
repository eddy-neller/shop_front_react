import "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import type { CommunityMember } from "@/features/User/types/member";
import { memberKeys } from "@/lib/utils/queryKeys";
vi.mock("@/features/User/lib/api/member", () => ({
  getMyMember: vi.fn(),
}));
import { getMyMember } from "@/features/User/lib/api/member";
import { useMyMember } from "@/features/User/hooks/useMember";

const member = rawMember as CommunityMember;

describe("useMyMember", () => {
  const setup = (queryClient?: QueryClient) =>
    renderHookTest({ useHook: () => useMyMember(), queryClient });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: member.userAccountId,
      roles: ["ROLE_USER"],
    });
  });

  it("should load the profile under the account key", async () => {
    vi.mocked(getMyMember).mockResolvedValueOnce(member);
    const { result, queryClient } = setup();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(member);
    expect(
      queryClient.getQueryData(memberKeys.me(member.userAccountId))
    ).toEqual(member);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getMyMember).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup();
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch for a visitor", () => {
    vi.mocked(useAuthUser).mockReturnValue(null);
    const { result } = setup();
    expect(result.current.fetchStatus).toBe("idle");
    expect(getMyMember).not.toHaveBeenCalled();
  });

  it("should not serve another account's profile", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    vi.mocked(getMyMember).mockResolvedValueOnce(member);
    const first = setup(client);
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();

    vi.mocked(useAuthUser).mockReturnValue({
      id: "other-account",
      roles: ["ROLE_USER"],
    });
    vi.mocked(getMyMember).mockResolvedValueOnce({
      ...member,
      userAccountId: "other-account",
      username: "bob",
    });
    const second = setup(client);
    expect(second.result.current.data).toBeUndefined();
    await waitFor(() =>
      expect(second.result.current.data?.username).toBe("bob")
    );
    expect(getMyMember).toHaveBeenCalledTimes(2);
    client.clear();
  });
});
