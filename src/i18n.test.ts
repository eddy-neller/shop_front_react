import i18n from "@/i18n";

// `/src/features/News/locales/fr/news.json` → ["fr", "news"]
const LOCALE_FILES = Object.keys(
  import.meta.glob("/src/**/locales/*/*.json")
).map((path) =>
  path
    .replace(/\.json$/, "")
    .split("/")
    .slice(-2)
);

describe("i18n", () => {
  // Un namespace sans règle dans `resourcesToBackend` afficherait ses clés.
  it.each(LOCALE_FILES)("should load %s/%s", async (lng, ns) => {
    await i18n.changeLanguage(lng);

    expect(i18n.hasResourceBundle(lng, ns)).toBe(true);
  });

  // Un lecteur d'écran choisit sa prononciation d'après `<html lang>`.
  it.each(["fr", "en"])("should declare the page in %s", async (lng) => {
    document.documentElement.lang = "";

    await i18n.changeLanguage(lng);

    expect(document.documentElement.lang).toBe(lng);
  });

  it("should translate every namespace in both languages", () => {
    const namespaces = (lng: string) =>
      LOCALE_FILES.filter(([fileLng]) => fileLng === lng)
        .map(([, ns]) => ns)
        .sort();

    expect(namespaces("fr")).toEqual(namespaces("en"));
  });
});
