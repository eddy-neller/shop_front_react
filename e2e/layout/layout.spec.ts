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

test.describe("header on a phone", () => {
  test("should name the sign-in button reduced to its icon", async ({
    page,
    header,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/about");

    await expect(header.guestMenu).toBeVisible();
    await expect(header.guestMenu.getByText("Sign in / Sign up")).toBeHidden();
  });
});

test.describe("footer position", () => {
  test("should end a short page at the bottom of the window", async ({
    page,
  }) => {
    const height = 1500;
    await page.setViewportSize({ width: 1440, height });
    await page.goto("/forgot-password");
    await expect(
      page.getByRole("heading", { level: 1, name: "Forgot" })
    ).toBeVisible();

    const box = await page.getByRole("contentinfo").boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.y + box!.height)).toBe(height);
  });
});

test.describe("page background", () => {
  test("should also fill the strip under the page, where the player sits", async ({
    page,
  }) => {
    await page.goto("/about");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();

    const [frame, content] = await main.evaluate((element) =>
      [element, element.querySelector(":scope > .bg-page")!].map(
        (node) => getComputedStyle(node).backgroundColor
      )
    );
    expect(frame).toBe(content);
  });
});

test.describe("skip link", () => {
  test("should show on the first Tab and lead to the content", async ({
    page,
  }) => {
    await page.goto("/contact");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const link = page.getByRole("link", { name: "Skip to content" });
    await expect(link).not.toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("main").locator(":focus")).toHaveCount(1);
  });
});
