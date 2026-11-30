import { isRecord, readStringField } from "@/lib/utils/typeGuards";

describe("isRecord", () => {
  it("should accept plain objects and arrays", () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord([])).toBe(true);
  });

  it("should reject null and primitives", () => {
    expect(isRecord(null)).toBe(false);
    expect(isRecord(undefined)).toBe(false);
    expect(isRecord("text")).toBe(false);
    expect(isRecord(42)).toBe(false);
  });
});

describe("readStringField", () => {
  it("should return the field when it is a string", () => {
    expect(readStringField({ email: "a@b.c" }, "email")).toBe("a@b.c");
  });

  it("should return undefined when the field is not a string", () => {
    expect(readStringField({ email: 42 }, "email")).toBeUndefined();
    expect(readStringField({ email: null }, "email")).toBeUndefined();
    expect(readStringField({}, "email")).toBeUndefined();
  });

  it("should return undefined when the value is not an object", () => {
    expect(readStringField(null, "email")).toBeUndefined();
    expect(readStringField("a@b.c", "email")).toBeUndefined();
  });
});
