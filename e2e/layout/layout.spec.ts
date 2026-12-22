import { expect, test } from "../support/fixtures";

test.describe("header width", () => {
  test.beforeEach(async ({ page }) => {
    // Le français a les libellés les plus longs.
    await page.addInitScript(() => localStorage.setItem("i18nextLng", "fr"));
  });

  // De part et d'autre des seuils `md`, `lg` et `xl`.
  for (const width of [360, 768, 1024, 1279, 1280]) {
    test(`should not scroll sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/about");
      await expect(
        page.getByRole("button", { name: "Passer en français" })
      ).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
