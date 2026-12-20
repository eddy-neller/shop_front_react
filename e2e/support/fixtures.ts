import {
  test as base,
  expect,
  type BrowserContext,
  type Locator,
  type Page,
  type Response,
} from "@playwright/test";
import { account, STORAGE_STATE, type Account, type Role } from "./env";

// Clé du jeton dans le localStorage (src/lib/auth/authSession.ts).
export const AUTH_KEY = "_auth_en_develop";

// Clés de session présentes dans la page : le jeton, et les clés `_type` /
// `_state` si un reste de react-auth-kit traîne.
export const storedAuthKeys = (page: Page): Promise<string[]> =>
  page.evaluate(
    (prefix) => Object.keys(localStorage).filter((k) => k.startsWith(prefix)),
    AUTH_KEY
  );

// Pose un jeton choisi (expiré, forgé…) avant le chargement de l'app.
export const seedToken = async (page: Page, token: string) => {
  await page.addInitScript(
    ([key, value]) => {
      // Une seule fois : un rechargement ne doit pas le remettre.
      if (!sessionStorage.getItem("e2e-seeded")) {
        localStorage.setItem(key, value);
        sessionStorage.setItem("e2e-seeded", "1");
      }
    },
    [AUTH_KEY, token] as const
  );
};

// L'en-tête, vu par un visiteur ou par un membre connecté.
export class AppHeader {
  readonly userMenu: Locator;
  readonly guestMenu: Locator;

  constructor(private readonly page: Page) {
    this.userMenu = page.getByRole("button", { name: "User menu" });
    this.guestMenu = page.getByRole("button", { name: "Sign in / Sign up" });
  }

  async logout() {
    await this.userMenu.click();
    await this.page
      .getByRole("menu", { name: "User menu" })
      .getByRole("button", { name: "Logout" })
      .click();
  }
}

const isLoginCall = (response: Response) =>
  response.request().method() === "POST" &&
  new URL(response.url()).pathname === "/api/auth/login";

// Remplit et envoie le formulaire de /login (la page doit être affichée).
// La passerelle limite les connexions (10 par minute) : sur un 429, on attend
// la fin de la fenêtre (Retry-After) et on renvoie le formulaire.
export const submitCredentials = async (
  page: Page,
  { email, password }: Account
) => {
  const form = page.getByRole("main");
  await form.getByLabel("Email address").fill(email);
  await form.getByLabel("Password", { exact: true }).fill(password);
  const submit = form.getByRole("button", { name: "Sign in", exact: true });

  for (let attempt = 1; ; attempt += 1) {
    // Attente posée avant le clic : la réponse ne peut pas lui échapper.
    const answered = page.waitForResponse(isLoginCall);
    await submit.click();
    const response = await answered;
    if (response.status() !== 429 || attempt === 5) return;

    const retryAfter = Number(response.headers()["retry-after"] ?? 60);
    const wait = Math.min(retryAfter, 60) * 1000 + 500;
    // L'attente ne doit pas consommer le délai du test (30 s par défaut).
    base.info().setTimeout(base.info().timeout + wait);
    await page.waitForTimeout(wait);
  }
};

export const submitLoginForm = (page: Page, role: Role) =>
  submitCredentials(page, account(role));

interface AuthFixtures {
  header: AppHeader;
  // Un nouveau contexte (un autre navigateur, en somme), connecté ou non.
  openContext: (role?: Role) => Promise<BrowserContext>;
}

export const test = base.extend<AuthFixtures>({
  header: async ({ page }, provide) => {
    await provide(new AppHeader(page));
  },

  openContext: async ({ browser }, provide) => {
    const opened: BrowserContext[] = [];
    await provide(async (role) => {
      const context = await browser.newContext({
        storageState: role ? STORAGE_STATE[role] : undefined,
      });
      opened.push(context);
      return context;
    });
    // Après le test, même s'il a échoué.
    await Promise.all(opened.map((context) => context.close()));
  },
});

export { expect };
