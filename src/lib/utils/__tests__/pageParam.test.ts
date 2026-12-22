import { pageSearch } from "@/lib/utils/pageParam";

describe("pageSearch", () => {
  it("should add the page past the first one", () => {
    expect(pageSearch(2)).toBe("?page=2");
  });

  it("should add nothing for the first page", () => {
    expect(pageSearch(1)).toBe("");
    expect(pageSearch(0)).toBe("");
  });
});
