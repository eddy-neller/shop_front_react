import i18n from "@/i18n";
import { createCommentSchema } from "@/features/News/schemas/comment";

describe("createCommentSchema", () => {
  const schema = () =>
    createCommentSchema(i18n.getFixedT("en", "news-comment"));
  const messageOf = (content: string) => {
    const result = schema().safeParse({ content });
    return result.success ? null : result.error.issues[0]?.message;
  };

  beforeAll(async () => {
    await i18n.loadNamespaces("news-comment");
  });

  it("should require a comment", () => {
    expect(messageOf("   ")).toBe("Comment is required");
  });

  it("should follow the API's length bounds", () => {
    expect(messageOf("Ok!")).toBe("Comment must be at least 5 characters");
    expect(messageOf("a".repeat(1001))).toBe(
      "Comment must be at most 1000 characters"
    );
    expect(messageOf("a".repeat(1000))).toBeNull();
  });

  it("should trim the comment", () => {
    expect(schema().parse({ content: "  Great news!  " })).toEqual({
      content: "Great news!",
    });
  });
});
