import { waitFor } from "@testing-library/react";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import type { CommunityMember } from "@/features/User/types/member";
import { memberKeys } from "@/lib/utils/queryKeys";

vi.mock("@/features/User/lib/api/member", () => ({
  getMember: vi.fn(),
}));

import { getMember } from "@/features/User/lib/api/member";
import { useMember } from "@/features/User/hooks/useMember";

const member = rawMember as CommunityMember;

describe("useMember", () => {
  const setup = (id: string | undefined) =>
    renderHookTest({ useHook: () => useMember(id) });

  it("should load the member under its detail key", async () => {
    vi.mocked(getMember).mockResolvedValueOnce(member);
    const { result, queryClient } = setup(member.userAccountId);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(member);
    expect(getMember).toHaveBeenCalledWith(
      member.userAccountId,
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData(memberKeys.detail(member.userAccountId))
    ).toEqual(member);
  });

  it("should expose loading errors", async () => {
    vi.mocked(getMember).mockRejectedValueOnce(new Error("Failed"));
    const { result } = setup(member.userAccountId);

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not fetch without an id", () => {
    const { result } = setup(undefined);

    expect(result.current.fetchStatus).toBe("idle");
    expect(getMember).not.toHaveBeenCalled();
  });
});
