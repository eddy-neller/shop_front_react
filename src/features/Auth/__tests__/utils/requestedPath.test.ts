import { readRequestedPath } from "@/features/Auth/utils/requestedPath";

describe("readRequestedPath", () => {
  it.each(["/", "/user", "/products?cat=42", "/user/profile#avatar"])(
    "should keep the internal path %s",
    (from) => {
      expect(readRequestedPath({ from })).toBe(from);
    }
  );

  it.each([
    "//evil.example",
    "/\\evil.example",
    "https://evil.example",
    "javascript:alert(1)",
    "user",
    "",
  ])("should reject %j, which does not stay on the site", (from) => {
    expect(readRequestedPath({ from })).toBeNull();
  });

  it.each([null, undefined, "/user", { from: 42 }])(
    "should return null when the state holds no path (%j)",
    (state) => {
      expect(readRequestedPath(state)).toBeNull();
    }
  );
});
