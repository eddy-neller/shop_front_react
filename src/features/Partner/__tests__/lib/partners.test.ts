import { vi, type Mock } from "vitest";
import httpClient from "@/lib/api/httpClient";
import { makeAxiosResponse } from "@/lib/utils/tests/axiosHelper";
import rawPartners from "@/features/Partner/__tests__/fixtures/partners.json";
import rawPartner from "@/features/Partner/__tests__/fixtures/partner.json";
import type { Partner, PartnerSummary } from "@/features/Partner/types/partner";
import {
  addPartner,
  getPartner,
  getPartners,
  incrementPartnerClick,
  uploadPartnerImage,
} from "@/features/Partner/lib/api/partners";

vi.mock("@/lib/api/httpClient", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
  },
}));

const mockGet = httpClient.get as Mock;
const mockPatch = httpClient.patch as Mock;
const partners: PartnerSummary[] = rawPartners;
const partner: Partner = rawPartner;

describe("partner partners api", () => {
  it("should load a page of partners with its totals", async () => {
    mockGet.mockResolvedValueOnce(
      makeAxiosResponse(partners, 200, "OK", {
        "x-total-count": "20",
        "x-total-pages": "2",
      })
    );
    const params = {
      page: 2,
      itemsPerPage: 12,
      order: { nbClic: "desc" as const },
    };

    const result = await getPartners(params);

    expect(mockGet).toHaveBeenCalledWith("/community/partners", {
      params,
      signal: undefined,
    });
    expect(result).toEqual({ items: partners, totalItems: 20, totalPages: 2 });
  });

  it("should load one partner by id", async () => {
    mockGet.mockResolvedValueOnce(makeAxiosResponse(partner));

    const result = await getPartner(partner.id);

    expect(mockGet).toHaveBeenCalledWith(`/community/partners/${partner.id}`, {
      signal: undefined,
    });
    expect(result).toEqual(partner);
  });

  it("should return the created resource from a JSON proposal", async () => {
    vi.mocked(httpClient.post).mockResolvedValueOnce(
      makeAxiosResponse(partner, 201)
    );
    const payload = {
      title: partner.title,
      url: partner.url,
      description: { en: partner.description },
      userAccountId: "user-a",
    };
    expect(await addPartner(payload)).toEqual(partner);
    expect(httpClient.post).toHaveBeenCalledWith(
      "/community/partners",
      payload
    );
  });

  it("should send the image as a multipart form", async () => {
    const illustrated = { ...partner, imageUrl: "/uploads/partner.png" };
    vi.mocked(httpClient.post).mockResolvedValueOnce(
      makeAxiosResponse(illustrated)
    );
    const imageFile = new File(["png"], "partner.png", { type: "image/png" });

    expect(await uploadPartnerImage(partner.id, imageFile)).toEqual(
      illustrated
    );

    const [url, body] = vi.mocked(httpClient.post).mock.calls[0];
    expect(url).toBe(`/community/partners/${partner.id}/image`);
    expect((body as FormData).get("imageFile")).toEqual(imageFile);
  });

  it("should count a click as a merge-patch request", async () => {
    mockPatch.mockResolvedValueOnce(makeAxiosResponse(null, 204));

    await incrementPartnerClick(partner.id);

    expect(mockPatch).toHaveBeenCalledWith(
      `/community/partners/${partner.id}/increment`,
      {},
      { headers: { "Content-Type": "application/merge-patch+json" } }
    );
  });
});
