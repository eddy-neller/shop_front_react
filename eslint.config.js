import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";

export default defineConfig([
  {
    ignores: [
      "coverage",
      "dist",
      "node_modules",
      "build",
      // Sorties de Playwright (ignorées par git)
      "playwright-report",
      "test-results",
      "blob-report",
      "vite.config.ts",
      "vitest.config.ts",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ["**/*.{js,mjs,cjs,ts,jsx,tsx}"],
    plugins: { js, react: pluginReact, "react-hooks": pluginReactHooks },
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 2020,
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "react/react-in-jsx-scope": "off",
      // Règles recommandées du plugin, qui suivent ses montées de version.
      // `exhaustive-deps` passe en erreur : un warning ne bloquerait ni le
      // hook pre-commit ni la CI.
      ...pluginReactHooks.configs.recommended.rules,
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    // Règles typées : détectent aussi les `any` implicites (ex. `instanceof`
    // sur une classe générique) et les casts inutiles
    files: ["src/**/*.{ts,tsx}", "e2e/**/*.ts", "playwright.config.ts"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-argument": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      // Props en lecture seule : un composant ne modifie jamais ce qu'il
      // reçoit, le parent produit une nouvelle valeur. `config` : les
      // intercepteurs Axios modifient la requête par conception.
      "no-param-reassign": [
        "error",
        { props: true, ignorePropertyModificationsFor: ["config"] },
      ],
    },
  },
  {
    // Les matchers asymétriques de Vitest (`expect.any()`,
    // `expect.objectContaining()`…) sont typés `any` par la bibliothèque.
    // Les autres règles `no-unsafe-*` restent actives : un `any` stocké dans
    // une variable puis utilisé est toujours signalé.
    files: [
      "src/**/__tests__/**/*.{ts,tsx}",
      "src/**/*.test.{ts,tsx}",
      "src/lib/utils/tests/**/*.{ts,tsx}",
    ],
    rules: {
      "@typescript-eslint/no-unsafe-assignment": "off",
    },
  },
]);
