import {
  diffForHumans,
  formatDate,
  formatDuration,
  formatPrice,
  truncate,
} from "@/lib/utils/helper";

describe("formatPrice", () => {
  it("should format a price in the given locale and currency", () => {
    expect(formatPrice(259.98, "en-US")).toBe("€259.98");
    expect(formatPrice(259.98, "en-US", "USD")).toBe("$259.98");
  });

  it("should return the same output on repeated calls", () => {
    expect(formatPrice(12.5, "en-US")).toBe(formatPrice(12.5, "en-US"));
  });

  it("should not reuse a cached formatter across currencies", () => {
    const eur = formatPrice(10, "en-US", "EUR");
    const usd = formatPrice(10, "en-US", "USD");

    expect(eur).not.toBe(usd);
    expect(eur).toContain("€");
    expect(usd).toContain("$");
  });

  it("should not reuse a cached formatter across locales", () => {
    const en = formatPrice(1234.5, "en-US", "EUR");
    const fr = formatPrice(1234.5, "fr-FR", "EUR");

    expect(en).not.toBe(fr);
    // en-US place le symbole en tête, fr-FR en queue.
    expect(en).toMatch(/^€/);
    expect(fr).toMatch(/€$/);
  });

  it("should build one formatter per locale and currency pair", async () => {
    vi.resetModules();
    // spyOn seul casse la construction : on relaie vers le vrai constructeur.
    const OriginalNumberFormat = Intl.NumberFormat;
    const numberFormatSpy = vi
      .spyOn(Intl, "NumberFormat")
      .mockImplementation(function (
        ...args: ConstructorParameters<typeof Intl.NumberFormat>
      ) {
        return new OriginalNumberFormat(...args);
      });
    const { formatPrice: freshFormatPrice } =
      await import("@/lib/utils/helper");

    freshFormatPrice(1, "en-US");
    freshFormatPrice(2, "en-US");
    freshFormatPrice(3, "en-US");
    expect(numberFormatSpy).toHaveBeenCalledTimes(1);

    freshFormatPrice(4, "fr-FR");
    expect(numberFormatSpy).toHaveBeenCalledTimes(2);

    freshFormatPrice(5, "en-US", "USD");
    expect(numberFormatSpy).toHaveBeenCalledTimes(3);

    numberFormatSpy.mockRestore();
  });
});

describe("formatDate", () => {
  const date = "2026-06-08T12:34:56+00:00";

  it("should format a date with time by default", () => {
    // Comparé au chemin natif d'origine : l'heure rendue dépend du fuseau de
    // la machine, mais l'équivalence avec toLocaleDateString, elle, non.
    const native = new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    expect(formatDate(date, "en-US")).toBe(native);
    expect(formatDate(date, "en-US")).toMatch(/^June 8, 2026 at /);
  });

  it("should format a date without time when showTime is false", () => {
    expect(formatDate(date, "en-US", false)).toBe("June 8, 2026");
  });

  it("should honour the requested locale", () => {
    expect(formatDate(date, "fr-FR", false)).toBe("8 juin 2026");
  });

  it("should still accept custom options", () => {
    expect(formatDate(date, "en-US", true, { year: "numeric" })).toBe("2026");
  });

  it("should return an empty string on an unparsable date", () => {
    expect(formatDate("not-a-date", "en-US")).toBe("");
  });

  it("should build one formatter per locale and showTime pair", async () => {
    vi.resetModules();
    const OriginalDateTimeFormat = Intl.DateTimeFormat;
    const dateTimeFormatSpy = vi
      .spyOn(Intl, "DateTimeFormat")
      .mockImplementation(function (
        ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
      ) {
        return new OriginalDateTimeFormat(...args);
      });
    const { formatDate: freshFormatDate } = await import("@/lib/utils/helper");

    freshFormatDate(date, "en-US");
    freshFormatDate(date, "en-US");
    expect(dateTimeFormatSpy).toHaveBeenCalledTimes(1);

    freshFormatDate(date, "en-US", false);
    expect(dateTimeFormatSpy).toHaveBeenCalledTimes(2);

    freshFormatDate(date, "fr-FR");
    expect(dateTimeFormatSpy).toHaveBeenCalledTimes(3);

    dateTimeFormatSpy.mockRestore();
  });
});

describe("truncate", () => {
  it("should return an empty string for a missing text", () => {
    expect(truncate(undefined)).toBe("");
    expect(truncate(null)).toBe("");
    expect(truncate("")).toBe("");
  });

  it("should return the text unchanged when it fits the limit", () => {
    expect(truncate("Short title", 25)).toBe("Short title");
    expect(truncate("Exactly ten", 11)).toBe("Exactly ten");
  });

  it("should cut at the last word boundary and append an ellipsis", () => {
    expect(truncate("The quick brown fox jumps", 12)).toBe("The quick...");
  });

  it("should keep the boundary word when the cut lands right after it", () => {
    expect(truncate("Hello world again", 11)).toBe("Hello world...");
  });

  it("should cut mid-word when the text has no space", () => {
    expect(truncate("Supercalifragilistic", 5)).toBe("Superc...");
  });
});

describe("formatDuration", () => {
  it("should format minutes and seconds", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(65.9)).toBe("1:05");
    expect(formatDuration(417.21)).toBe("6:57");
  });

  it("should add the hours past one hour", () => {
    expect(formatDuration(3909)).toBe("1:05:09");
  });

  it("should read an unknown duration as zero", () => {
    expect(formatDuration(Number.NaN)).toBe("0:00");
    expect(formatDuration(-3)).toBe("0:00");
  });
});

describe("diffForHumans", () => {
  const now = Date.parse("2026-01-01T12:00:00Z");

  it("should measure the date against the given time", () => {
    const date = "2026-01-01T11:58:00Z";

    expect(diffForHumans(date, now)).toBe("2 minutes ago");
    expect(diffForHumans(date, now + 60_000)).toBe("3 minutes ago");
  });

  it("should follow the locale", () => {
    expect(diffForHumans("2026-01-01T11:58:00Z", now, "fr")).toBe(
      "il y a 2 minutes"
    );
  });

  // `now` est le début de la minute : la date vient de passer.
  it("should not announce a date of the current minute as future", () => {
    expect(diffForHumans("2026-01-01T12:00:50Z", now)).toBe(
      "less than a minute ago"
    );
  });

  it("should keep a later date in the future", () => {
    expect(diffForHumans("2026-01-01T12:05:00Z", now)).toBe("in 5 minutes");
  });
});
