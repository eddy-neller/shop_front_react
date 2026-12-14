import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawSignatures from "@/features/Guestbook/__tests__/fixtures/signatures.json";
import rawSignature from "@/features/Guestbook/__tests__/fixtures/signature.json";
import type { Signature } from "@/features/Guestbook/types/signature";
import {
  addSignature,
  getSignatures,
} from "@/features/Guestbook/lib/api/signatures";

vi.mock("@/lib/api/httpClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const mockGet = httpClient.get as Mock;
const mockPost = httpClient.post as Mock;
const signatures = rawSignatures as Signature[];
const signature: Signature = rawSignature;

describe("guestbook signatures api", () => {
  it("should load a page of signatures with its totals", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(signatures, 200, "OK", {
        "x-total-count": "30",
        "x-total-pages": "5",
      })
    );
    const params = {
      page: 2,
      itemsPerPage: 6,
      order: { createdAt: "desc" as const },
    };

    const result = await getSignatures(params);

    expect(mockGet).toHaveBeenCalledWith("/community/signatures", { params });
    expect(result).toEqual({
      items: signatures,
      totalItems: 30,
      totalPages: 5,
    });
  });

  it("should post a new signature and return it", async () => {
    mockPost.mockResolvedValueOnce(makeAxiosResponse(signature, 201));
    const payload = { auteur: signature.auteur, message: signature.message };

    const result = await addSignature(payload);

    expect(mockPost).toHaveBeenCalledWith("/community/signatures", payload);
    expect(result).toEqual(signature);
  });
});
