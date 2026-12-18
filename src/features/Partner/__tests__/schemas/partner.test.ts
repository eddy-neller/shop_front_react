import i18n from "@/i18n";
import { createPartnerSchema } from "@/features/Partner/schemas/partner";

describe("createPartnerSchema", () => {
  const setup = () => createPartnerSchema(i18n.getFixedT("en", "partner"));
  const valid = {
    title: "AB",
    url: "https://example.com",
    description: { en: "AB", fr: "" },
  };
  it("should accept the backend minimum and maximum lengths", () => {
    const schema = setup();
    expect(schema.safeParse(valid).success).toBe(true);
    expect(
      schema.safeParse({
        ...valid,
        title: "A".repeat(100),
        description: { en: "A".repeat(1000), fr: "B".repeat(1000) },
      }).success
    ).toBe(true);
  });
  it.each([
    "javascript:alert(1)",
    "ftp://example.com",
    "https://localhost",
    "invalid",
  ])("should reject unsafe or incomplete URL %s", (url) => {
    expect(setup().safeParse({ ...valid, url }).success).toBe(false);
  });
  it("should require the English description before checking its length", () => {
    const result = setup().safeParse({
      ...valid,
      description: { en: "  ", fr: "" },
    });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "The English description is required",
    ]);
  });
  it("should reject missing English and overlong translations", () => {
    for (const description of [
      { en: "", fr: "Texte" },
      { en: "A".repeat(1001), fr: "" },
      { en: "AB", fr: "x" },
    ]) {
      expect(setup().safeParse({ ...valid, description }).success).toBe(false);
    }
  });
});
