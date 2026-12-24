import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { readImageSize } from "@/lib/utils/image";
import { createPartnerSchema } from "@/features/Partner/schemas/partner";

// jsdom n'a pas createImageBitmap : la lecture des dimensions est simulée.
vi.mock("@/lib/utils/image", () => ({ readImageSize: vi.fn() }));

const makeFile = (type = "image/png", size = 1024) =>
  new File([new Uint8Array(size)], "partner", { type });

// jsdom ne permet pas de construire une FileList : on prend celle d'un champ.
const makeFileList = async (file?: File): Promise<FileList | null> => {
  const input = document.createElement("input");
  input.type = "file";
  if (file) await userEvent.upload(input, file);
  return input.files;
};

describe("createPartnerSchema", () => {
  const setup = () => createPartnerSchema(i18n.getFixedT("en", "partner"));
  const text = {
    title: "AB",
    url: "https://example.com",
    description: { en: "AB", fr: "" },
  };
  let valid: typeof text & { imageFile: FileList | null };

  beforeEach(async () => {
    vi.mocked(readImageSize).mockResolvedValue({ width: 1280, height: 960 });
    valid = { ...text, imageFile: await makeFileList(makeFile()) };
  });

  it("should accept the backend minimum and maximum lengths", async () => {
    const schema = setup();
    expect((await schema.safeParseAsync(valid)).success).toBe(true);
    const longest = await schema.safeParseAsync({
      ...valid,
      title: "A".repeat(100),
      description: { en: "A".repeat(1000), fr: "B".repeat(1000) },
    });
    expect(longest.success).toBe(true);
  });
  it.each([
    "javascript:alert(1)",
    "ftp://example.com",
    "https://localhost",
    "invalid",
  ])("should reject unsafe or incomplete URL %s", async (url) => {
    expect((await setup().safeParseAsync({ ...valid, url })).success).toBe(
      false
    );
  });
  it("should require the English description before checking its length", async () => {
    const result = await setup().safeParseAsync({
      ...valid,
      description: { en: "  ", fr: "" },
    });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "The English description is required",
    ]);
  });
  it("should reject missing English and overlong translations", async () => {
    for (const description of [
      { en: "", fr: "Texte" },
      { en: "A".repeat(1001), fr: "" },
      { en: "AB", fr: "x" },
    ]) {
      expect(
        (await setup().safeParseAsync({ ...valid, description })).success
      ).toBe(false);
    }
  });

  describe("image", () => {
    const messages = async (file?: File) => {
      const result = await setup().safeParseAsync({
        ...valid,
        imageFile: await makeFileList(file),
      });
      return result.error?.issues.map((issue) => issue.message);
    };

    it("should accept a PNG or JPEG image at the backend's limits", async () => {
      expect(
        await messages(makeFile("image/jpeg", 2 * 1024 * 1024))
      ).toBeUndefined();
    });

    it("should require an image", async () => {
      expect(await messages()).toEqual(["The website image is required"]);
    });

    it("should refuse a format the API does not accept", async () => {
      expect(await messages(makeFile("image/webp"))).toEqual([
        "Only PNG and JPEG images are allowed",
      ]);
    });

    it("should refuse a file over 2 MB", async () => {
      expect(
        await messages(makeFile("image/png", 2 * 1024 * 1024 + 1))
      ).toEqual(["The image must be at most 2 MB"]);
    });

    it.each([
      [1281, 960],
      [1280, 961],
    ])("should refuse a %i×%i image", async (width, height) => {
      vi.mocked(readImageSize).mockResolvedValue({ width, height });

      expect(await messages(makeFile())).toEqual([
        "The image must be at most 1280×960 pixels",
      ]);
    });

    it("should refuse a file the browser cannot read as an image", async () => {
      vi.mocked(readImageSize).mockResolvedValue(null);

      expect(await messages(makeFile())).toEqual([
        "Only PNG and JPEG images are allowed",
      ]);
    });
  });
});
