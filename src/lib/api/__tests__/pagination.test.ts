import { readPaginationHeaders } from "@/lib/api/pagination";

describe("readPaginationHeaders", () => {
  const items = ["a", "b"];

  it("should read the totals from the X-Total headers", () => {
    expect(
      readPaginationHeaders(items, {
        "x-total-count": "12",
        "x-total-pages": "6",
      })
    ).toEqual({ items, totalItems: 12, totalPages: 6 });
  });

  it("should accept numeric header values", () => {
    expect(
      readPaginationHeaders(items, { "x-total-count": 3, "x-total-pages": 2 })
    ).toEqual({ items, totalItems: 3, totalPages: 2 });
  });

  it("should fall back to the item count and a single page", () => {
    expect(readPaginationHeaders(items, {})).toEqual({
      items,
      totalItems: 2,
      totalPages: 1,
    });
  });

  it("should ignore unparsable header values", () => {
    expect(
      readPaginationHeaders(items, {
        "x-total-count": "abc",
        "x-total-pages": null,
      })
    ).toEqual({ items, totalItems: 2, totalPages: 1 });
  });
});
