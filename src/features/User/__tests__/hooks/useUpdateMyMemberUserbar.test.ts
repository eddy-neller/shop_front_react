import "@/lib/utils/tests/mocks/mockAuthHelper";
import { act, waitFor } from "@testing-library/react";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import rawMember from "@/features/User/__tests__/fixtures/member-userbar.json";
import type { CommunityMember } from "@/features/User/types/member";
import { memberKeys } from "@/lib/utils/queryKeys";

vi.mock("@/features/User/lib/api/member", () => ({
  getMyMember: vi.fn(),
  updateMyMemberProfile: vi.fn(),
  updateMyMemberUserbar: vi.fn(),
}));

import { updateMyMemberUserbar } from "@/features/User/lib/api/member";
import { useUpdateMyMemberUserbar } from "@/features/User/hooks/useMember";

const member = rawMember as CommunityMember;
const file = new File([new Uint8Array(16)], "userbar.png", {
  type: "image/png",
});

describe("useUpdateMyMemberUserbar", () => {
  const setup = () =>
    renderHookTest({ useHook: () => useUpdateMyMemberUserbar() });

  it("should upload the file and store the answer under the account key", async () => {
    vi.mocked(updateMyMemberUserbar).mockResolvedValueOnce(member);
    const { result, queryClient } = setup();
    const setQueryData = vi.spyOn(queryClient, "setQueryData");
    const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");

    act(() => {
      result.current.mutate(file);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(updateMyMemberUserbar).toHaveBeenCalledWith(file);
    expect(setQueryData).toHaveBeenCalledWith(
      memberKeys.me(member.userAccountId),
      member
    );
    // La fiche publique du membre montre les mêmes champs.
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: memberKeys.detail(member.userAccountId),
    });
  });

  it("should leave the cache untouched on error", async () => {
    vi.mocked(updateMyMemberUserbar).mockRejectedValueOnce(new Error("Failed"));
    const { result, queryClient } = setup();
    const setQueryData = vi.spyOn(queryClient, "setQueryData");

    act(() => {
      result.current.mutate(file);
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(setQueryData).not.toHaveBeenCalled();
  });
});
