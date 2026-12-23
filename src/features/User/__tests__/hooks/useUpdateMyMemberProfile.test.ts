import "@/lib/utils/tests/mocks/mockAuthHelper";
import { act, waitFor } from "@testing-library/react";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import type { CommunityMember } from "@/features/User/types/member";
import { memberKeys } from "@/lib/utils/queryKeys";

vi.mock("@/features/User/lib/api/member", () => ({
  getMyMember: vi.fn(),
  updateMyMemberProfile: vi.fn(),
}));

import { updateMyMemberProfile } from "@/features/User/lib/api/member";
import { useUpdateMyMemberProfile } from "@/features/User/hooks/useMember";

const member = rawMember as CommunityMember;

describe("useUpdateMyMemberProfile", () => {
  const setup = () =>
    renderHookTest({ useHook: () => useUpdateMyMemberProfile() });

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: member.userAccountId,
      roles: ["ROLE_USER"],
    });
  });

  it("should send the profile and store the answer under the account key", async () => {
    const updated = { ...member, job: "Developer" };
    vi.mocked(updateMyMemberProfile).mockResolvedValueOnce(updated);
    const { result, queryClient } = setup();
    const setQueryData = vi.spyOn(queryClient, "setQueryData");
    const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");

    act(() => {
      result.current.mutate({ job: "Developer" });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(updateMyMemberProfile).toHaveBeenCalledWith({ job: "Developer" });
    expect(setQueryData).toHaveBeenCalledWith(
      memberKeys.me(member.userAccountId),
      updated
    );
    // La fiche publique du membre montre les mêmes champs.
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: memberKeys.detail(member.userAccountId),
    });
  });

  it("should leave the cache untouched on error", async () => {
    vi.mocked(updateMyMemberProfile).mockRejectedValueOnce(new Error("Failed"));
    const { result, queryClient } = setup();
    const setQueryData = vi.spyOn(queryClient, "setQueryData");

    act(() => {
      result.current.mutate({ job: "Developer" });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(setQueryData).not.toHaveBeenCalled();
  });
});
