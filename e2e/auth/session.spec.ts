import { STORAGE_STATE } from "../support/env";
import {
  AUTH_KEY,
  expect,
  storedAuthKeys,
  submitCredentials,
  submitLoginForm,
  test,
} from "../support/fixtures";

test.describe("sign in", () => {
  test("should open a session that survives a reload", async ({
    page,
    header,
  }) => {
    await page.goto("/login");
    await submitLoginForm(page, "member");

    await expect(page).toHaveURL("/user");
    await expect(header.userMenu).toBeVisible();
    // Le jeton seul : ni l'identité ni les rôles en clair à côté.
    expect(await storedAuthKeys(page)).toEqual([AUTH_KEY]);

    await page.reload();
    await expect(page).toHaveURL("/user");
    await expect(header.userMenu).toBeVisible();
  });

  test("should refuse wrong credentials without storing anything", async ({
    page,
  }) => {
    await page.goto("/login");
    await submitCredentials(page, {
      email: "nobody@example.com",
      password: "Wrong-pass-1",
    });

    await expect(page.getByText("Identifiants invalides")).toBeVisible();
    await expect(page).toHaveURL("/login");
    expect(await storedAuthKeys(page)).toEqual([]);
  });
});

test.describe("signed in", () => {
  // Chaque test de ce bloc démarre avec la session du setup.
  test.use({ storageState: STORAGE_STATE.member });

  test("should send a signed-in user away from the login page", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(page).toHaveURL("/user");
  });

  test("should close the session completely on logout", async ({
    page,
    header,
  }) => {
    await page.goto("/user");
    await header.logout();

    await expect(page).toHaveURL("/login");
    await expect(header.guestMenu).toBeVisible();
    expect(await storedAuthKeys(page)).toEqual([]);

    // Plus rien d'accessible, même en tapant l'adresse.
    await page.goto("/user/profile");
    await expect(page).toHaveURL("/login");
  });
});
