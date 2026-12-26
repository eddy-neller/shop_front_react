import { act, waitFor } from "@testing-library/react";
import { vi, type Mock } from "vitest";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import { authKeys } from "@/lib/utils/queryKeys";

vi.mock("@/features/Auth/lib/api/auth", () => ({
  checkPasswordResetToken: vi.fn(),
}));

import { checkPasswordResetToken } from "@/features/Auth/lib/api/auth";
import { usePasswordResetToken } from "@/features/Auth/hooks/usePasswordResetToken";

const mockCheckPasswordResetToken = checkPasswordResetToken as Mock;

describe("usePasswordResetToken", () => {
  const setup = (token = "token-123") =>
    renderHookTest({ useHook: () => usePasswordResetToken(token) });

  it("should accept a valid token under its own key", async () => {
    mockCheckPasswordResetToken.mockResolvedValueOnce(undefined);

    const { result, queryClient } = setup();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockCheckPasswordResetToken).toHaveBeenCalledWith({
      token: "token-123",
    });
    expect(
      queryClient.getQueryData(authKeys.passwordResetToken("token-123"))
    ).toBe(true);
  });

  it("should fail when the API refuses the token", async () => {
    mockCheckPasswordResetToken.mockRejectedValueOnce(new Error("Invalid"));

    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("should not call the API without a token", () => {
    const { result } = setup("  ");

    expect(result.current.fetchStatus).toBe("idle");
    expect(mockCheckPasswordResetToken).not.toHaveBeenCalled();
  });

  it("should not check the token again when the language changes", async () => {
    mockCheckPasswordResetToken.mockResolvedValueOnce(undefined);
    const { result, queryClient } = setup();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // Ce que fait le sélecteur de langue du Header.
    await act(async () => {
      await queryClient.invalidateQueries();
      await queryClient.refetchQueries({ type: "active" });
    });

    expect(mockCheckPasswordResetToken).toHaveBeenCalledTimes(1);
    expect(result.current.isSuccess).toBe(true);
  });
});
