import { defineConfig, devices } from "@playwright/test";
import { BASE_URL, PORT } from "./e2e/support/env";

export default defineConfig({
  testDir: "e2e",
  // La pile back est partagée (comptes, limites de connexion) : un test à la
  // fois, pour que deux tests ne se gênent pas sur le même compte.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    locale: "en-US",
    // Trace gardée à chaque échec : `npx playwright show-trace <zip>`.
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // Vérifie la pile et enregistre une session par rôle.
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
  ],
  // Le front seul : la pile back (passerelle sur :20800) doit déjà tourner,
  // auth.setup.ts le vérifie.
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
