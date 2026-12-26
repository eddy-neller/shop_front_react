import { defineConfig } from "vitest/config";
import babel from "@rolldown/plugin-babel";
import { reactCompilerPreset } from "@vitejs/plugin-react";
import * as path from "node:path";

export default defineConfig({
  // Les tests passent par le React Compiler comme l'application : un
  // composant que la compilation casserait échoue ici, pas en production.
  plugins: [babel({ presets: [reactCompilerPreset()] })],
  test: {
    include: ["src/**/*.test.{ts,tsx}", "src/**/__tests__/**/*.{ts,tsx}"],
    environment: "jsdom",
    globals: true,
    setupFiles: "src/setupTests.ts",
    // Valeur fixe pour les tests, indépendante du `.env` du développeur et
    // absente en CI : sans elle, httpClient signale une VITE_API_URL vide.
    env: { VITE_API_URL: "/api" },
    reporters: ["dot"],
    testTimeout: 10000,
    // En local, Vitest prendrait presque tous les cœurs : deux suites lancées
    // en même temps satureraient la machine. Les runners CI, plus petits,
    // gardent la valeur par défaut.
    maxWorkers: process.env.CI ? undefined : 5,
    // jsdom est préparé une fois par processus et non par fichier ; chaque
    // fichier garde sa propre `window` et ses modules. Ce mode retient la
    // mémoire d'un fichier à l'autre : au-delà de la limite, le processus est
    // remplacé.
    pool: "vmForks",
    vmMemoryLimit: "400MB",
    coverage: {
      reporter: ["html"],
      include: ["**/src/**"],
      exclude: [
        "**/src/contexts/**",
        "**/src/**/contexts/**",
        "**/src/layouts/**",
        "**/src/**/layouts/**",
        "**/src/lib/api/**",
        "**/src/**/lib/api/**",
        "**/src/**/types/**",
        "**/src/lib/utils/**",
        "**/src/main.tsx",
        "**/src/i18n.ts",
        "**/src/features/Auth/utils/authEventListener.ts",
        "**/src/components/ui/**",
      ],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
});
