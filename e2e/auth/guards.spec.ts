import { makeJwt } from "@/lib/utils/tests/makeJwt";
import { STORAGE_STATE } from "../support/env";
import {
  expect,
  seedToken,
  storedAuthKeys,
  submitLoginForm,
  test,
} from "../support/fixtures";

const PROTECTED_PAGES = [
  "/user",
  "/user/profile",
  "/user/password",
  "/user/avatar",
  "/user/addresses",
  "/cart",
  // Formulaire de commentaire d'une actualité : l'identifiant importe peu,
  // le garde redirige avant de charger l'article.
  "/news/any-article/add",
  "/news/any-article/edit/any-comment",
];

test.describe("protected pages", () => {
  for (const path of PROTECTED_PAGES) {
    test(`should send a guest from ${path} to the login page`, async ({
      page,
    }) => {
      await page.goto(path);
      await expect(page).toHaveURL("/login");
    });
  }

  test("should never ask the API for private data as a guest", async ({
    page,
  }) => {
    const privateCalls: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (
        /^\/api\/(users\/me|shop\/me|community\/members\/me)\b/.test(pathname)
      ) {
        privateCalls.push(pathname);
      }
    });

    for (const path of PROTECTED_PAGES) {
      await page.goto(path);
      await expect(page).toHaveURL("/login");
    }
    expect(privateCalls).toEqual([]);
  });
});

test.describe("stale tokens", () => {
  test("should drop a token expired before the visit, silently", async ({
    page,
    header,
  }) => {
    await seedToken(page, makeJwt({ expiresIn: -60 }));
    await page.goto("/user");

    await expect(page).toHaveURL("/login");
    await expect(header.guestMenu).toBeVisible();
    expect(await storedAuthKeys(page)).toEqual([]);
    // Revenir le lendemain n'appelle pas de message.
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Session expirée")).toHaveCount(0);
  });

  test("should drop an expired token on a public page", async ({
    page,
    header,
  }) => {
    await seedToken(page, makeJwt({ expiresIn: -60 }));
    await page.goto("/about");

    await expect(page).toHaveURL("/about");
    await expect(header.guestMenu).toBeVisible();
    expect(await storedAuthKeys(page)).toEqual([]);
  });

  test("should drop a token the API rejects and say so", async ({
    page,
    header,
  }) => {
    // Lisible et non expiré, mais non signé par le back : l'API répond 401.
    await seedToken(page, makeJwt({ expiresIn: 3600 }));
    await page.goto("/user");

    await expect(page).toHaveURL("/login");
    await expect(page.getByText("Session invalide")).toBeVisible();
    await expect(header.guestMenu).toBeVisible();
    expect(await storedAuthKeys(page)).toEqual([]);
  });

  test.describe("expiring during use", () => {
    test.use({ storageState: STORAGE_STATE.member });

    test("should announce the expired session and leave", async ({
      page,
      header,
    }) => {
      // Horloge de la page pilotée par le test : le vrai jeton (15 min)
      // expire pour le front, le serveur l'accepte encore.
      await page.clock.install();
      await page.goto("/user");
      await expect(header.userMenu).toBeVisible();

      // Sans aucune action : le store prévient l'interface à l'exp du jeton.
      await page.clock.fastForward("16:00");

      await expect(page.getByText("Session expirée")).toBeVisible();
      await expect(page).toHaveURL("/login");
      expect(await storedAuthKeys(page)).toEqual([]);
    });
  });
});

test.describe("requested page", () => {
  test("should come back to the shop after signing in from it", async ({
    page,
  }) => {
    await page.goto("/products");
    // Les produits s'affichent une fois une catégorie choisie.
    await page
      .getByRole("button", { name: /^Select category/ })
      .first()
      .click();
    const addToCart = page.getByRole("button", { name: /add to cart/i });
    await addToCart.first().click();

    await expect(page).toHaveURL("/login");
    await submitLoginForm(page, "member");
    await expect(page).toHaveURL(/\/products/);
  });

  test("should never leave the site after signing in", async ({ page }) => {
    // Un state forgé (`//hote` commence par « / ») posé avant le démarrage
    // de l'app, que React Router lit dans history.state.
    await page.addInitScript(() => {
      if (location.pathname === "/login") {
        history.replaceState({ usr: { from: "//evil.example" }, idx: 0 }, "");
      }
    });
    await page.goto("/login");
    await submitLoginForm(page, "member");

    await expect(page).toHaveURL("/user");
  });
});
