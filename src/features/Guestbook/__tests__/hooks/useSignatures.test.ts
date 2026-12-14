import { waitFor } from "@testing-library/react";
import { vi, type Mock } from "vitest";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawSignatures from "@/features/Guestbook/__tests__/fixtures/signatures.json";
import rawSignature from "@/features/Guestbook/__tests__/fixtures/signature.json";
import type {
  Signature,
  SignatureListParams,
} from "@/features/Guestbook/types/signature";
import { guestbookKeys } from "@/lib/utils/queryKeys";

vi.mock("@/features/Guestbook/lib/api/signatures", () => ({
  getSignatures: vi.fn(),
  addSignature: vi.fn(),
}));

import {
  addSignature,
  getSignatures,
} from "@/features/Guestbook/lib/api/signatures";
import {
  SIGNATURES_PER_PAGE,
  useAddSignature,
  useSignatures,
} from "@/features/Guestbook/hooks/useSignatures";

const mockGetSignatures = getSignatures as Mock;
const mockAddSignature = addSignature as Mock;
const signatures = rawSignatures as Signature[];
const signature: Signature = rawSignature;

describe("useSignatures", () => {
  const expectedParams: SignatureListParams = {
    page: 2,
    itemsPerPage: SIGNATURES_PER_PAGE,
    order: { createdAt: "desc" },
  };

  it("should load the requested page, newest first", async () => {
    const page = { items: signatures, totalItems: 30, totalPages: 5 };
    mockGetSignatures.mockResolvedValueOnce(page);

    const { result } = renderHookTest({ useHook: () => useSignatures(2) });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetSignatures).toHaveBeenCalledWith(expectedParams);
    expect(result.current.data).toEqual(page);
  });

  it("should cache the page under the guestbook signatures key", async () => {
    mockGetSignatures.mockResolvedValueOnce({
      items: [],
      totalItems: 0,
      totalPages: 1,
    });

    const { result, queryClient } = renderHookTest({
      useHook: () => useSignatures(2),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(
      queryClient.getQueryData(guestbookKeys.signatures(expectedParams))
    ).toBeDefined();
  });

  it("should expose the error when loading fails", async () => {
    mockGetSignatures.mockRejectedValueOnce(
      makeAxiosError(500, "Internal Server Error", {})
    );

    const { result } = renderHookTest({ useHook: () => useSignatures(1) });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("useAddSignature", () => {
  const payload = { auteur: signature.auteur, message: signature.message };

  it("should post the signature and refresh the guestbook", async () => {
    mockAddSignature.mockResolvedValueOnce(signature);
    const { result, queryClient } = renderHookTest({
      useHook: () => useAddSignature(),
    });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(payload);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockAddSignature).toHaveBeenCalledWith(payload);
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: guestbookKeys.all,
    });
  });

  it("should not refresh the guestbook when posting fails", async () => {
    mockAddSignature.mockRejectedValueOnce(
      makeAxiosError(429, "Too Many Requests", {})
    );
    const { result, queryClient } = renderHookTest({
      useHook: () => useAddSignature(),
    });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(payload);

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(invalidateSpy).not.toHaveBeenCalled();
  });
});
