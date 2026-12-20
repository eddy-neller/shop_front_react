import { existsSync, readFileSync } from "node:fs";
import { test as setup, expect } from "@playwright/test";
import { isRecord } from "@/lib/utils/typeGuards";
import { STORAGE_STATE, type Role } from "./support/env";
import { AUTH_KEY, storedAuthKeys, submitLoginForm } from "./support/fixtures";

type StorageState = Awaited<
  ReturnType<import("@playwright/test").BrowserContext["storageState"]>
>;

// Durée de validité qu'il doit rester au jeton pour couvrir une exécution.
const MIN_VALIDITY = 5 * 60_000;

// Projet « setup » : joué avant les autres (dependencies dans la config).

setup("the backend stack answers", async ({ request }) => {
  // Une route publique, passée par le proxy Vite puis la passerelle.
  const response = await request.get("/api/shop/categories");
  expect(
    response.status(),
    "la pile back_php doit tourner (make up) : la passerelle ne répond pas"
  ).toBeLessThan(500);
});

// Une session enregistrée encore valide un moment est gardée : chaque
// connexion compte dans la limite de la passerelle (10 par minute).
const isStillValid = (path: string): boolean => {
  if (!existsSync(path)) return false;
  try {
    const state = JSON.parse(readFileSync(path, "utf8")) as StorageState;
    const token = state.origins
      .flatMap((origin) => origin.localStorage)
      .find((item) => item.name === AUTH_KEY)?.value;
    const payload: unknown = JSON.parse(
      Buffer.from(token?.split(".")[1] ?? "", "base64url").toString()
    );
    const exp = isRecord(payload) ? payload.exp : undefined;
    return typeof exp === "number" && exp * 1000 > Date.now() + MIN_VALIDITY;
  } catch {
    return false;
  }
};

for (const role of ["member", "moderator"] satisfies Role[]) {
  setup(`sign in as ${role}`, async ({ page }) => {
    setup.skip(isStillValid(STORAGE_STATE[role]), "session encore valide");

    await page.goto("/login");
    await submitLoginForm(page, role);
    await expect(page).toHaveURL("/user");
    expect(await storedAuthKeys(page)).toEqual(["_auth_en_develop"]);

    // localStorage compris : chaque test repartira de cette session.
    await page.context().storageState({ path: STORAGE_STATE[role] });
  });
}
