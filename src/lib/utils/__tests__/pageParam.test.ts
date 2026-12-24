import { isPastLastPage, pageSearch } from "@/lib/utils/pageParam";

describe("pageSearch", () => {
  it("should add the page past the first one", () => {
    expect(pageSearch(2)).toBe("?page=2");
  });

  it("should add nothing for the first page", () => {
    expect(pageSearch(1)).toBe("");
    expect(pageSearch(0)).toBe("");
  });
});

describe("isPastLastPage", () => {
  it("should tell a page past the last one", () => {
    expect(isPastLastPage(3, 2)).toBe(true);
    expect(isPastLastPage(2, 2)).toBe(false);
  });

  it("should accept the first page of an empty list", () => {
    expect(isPastLastPage(1, 0)).toBe(false);
    expect(isPastLastPage(2, 0)).toBe(true);
  });
});
