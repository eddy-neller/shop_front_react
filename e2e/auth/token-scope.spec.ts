import type { Request } from "@playwright/test";
import { BASE_URL, STORAGE_STATE } from "../support/env";
import { AUTH_KEY, expect, test } from "../support/fixtures";

test.use({ storageState: STORAGE_STATE.member });

// Pages qui chargent des données publiques, privées et des fichiers.
const PAGES = ["/", "/products", "/gallery", "/jukebox", "/user", "/cart"];

test("should send the token to the API only", async ({ page }) => {
  const withToken: Promise<string | null>[] = [];
  page.on("request", (request: Request) => {
    withToken.push(
      request
        .allHeaders()
        .then((headers) => (headers.authorization ? request.url() : null))
    );
  });

  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }

  const urls = (await Promise.all(withToken)).filter(
    (url): url is string => url !== null
  );
  // Le test n'a de sens que si des requêtes authentifiées sont parties.
  expect(urls.length).toBeGreaterThan(0);
  for (const url of urls) {
    expect(url, "jeton envoyé hors de l'API").toMatch(
      new RegExp(`^${BASE_URL}/api/`)
    );
  }
});

test("should not expose the token in the address bar or the page", async ({
  page,
}) => {
  await page.goto("/user/profile");
  const token = await page.evaluate(
    (key) => localStorage.getItem(key),
    AUTH_KEY
  );
  expect(token).toBeTruthy();

  expect(page.url()).not.toContain(token);
  expect(await page.content()).not.toContain(token);
});
