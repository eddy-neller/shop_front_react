import React from "react";
import { beforeAll, beforeEach, afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { configure as domConfigure } from "@testing-library/dom";
import i18n from "@/i18n";

globalThis.React = React;

// L'application charge ses traductions avec la page qui les demande. Les tests
// de composants n'ont pas de `<Suspense>` et lisent l'écran juste après le
// rendu : on charge tout d'avance.
const NAMESPACES = Object.keys(
  import.meta.glob("/src/**/locales/en/*.json")
).map((path) => path.replace(/^.*\/(.+)\.json$/, "$1"));

beforeAll(async () => {
  await i18n.loadNamespaces(NAMESPACES);
});

beforeEach(() => {
  vi.clearAllMocks();
});

beforeEach(async () => {
  localStorage.setItem("i18nextLng", "en");
  await i18n.changeLanguage("en");
});

afterEach(() => {
  cleanup();
});

// Mock global scrollTo for jsdom environment
globalThis.scrollTo = vi.fn();

// Mock global URL.createObjectURL for previewing in tests
globalThis.URL.createObjectURL = vi.fn(() => "mocked-image-url");
globalThis.URL.revokeObjectURL = vi.fn();

// Mock window.matchMedia for components that read media preferences in jsdom
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// jsdom n'a pas de ResizeObserver : ResponsiveContainer (recharts) l'appelle
// pour mesurer son parent.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// jsdom ne calcule aucune mise en page : les tailles valent 0, et recharts
// avertit d'un graphique de taille nulle. ResponsiveContainer (recharts 3) lit
// clientWidth / clientHeight : on donne une taille au seul conteneur recharts,
// les autres éléments gardent le comportement natif.
for (const prop of ["clientWidth", "clientHeight"] as const) {
  const native = Object.getOwnPropertyDescriptor(Element.prototype, prop);
  Object.defineProperty(Element.prototype, prop, {
    configurable: true,
    get(this: Element) {
      if (this.classList.contains("recharts-responsive-container")) {
        return 400;
      }
      return Number(native?.get?.call(this) ?? 0);
    },
  });
}

domConfigure({
  // findBy* et waitFor attendent 3 s au lieu d'1 : le premier rendu d'une page
  // charge sa route et ses traductions à la demande, ce qui dépasse 1 s quand
  // la suite sature le processeur (SurveyPage, NewsPages, PartnerPages).
  asyncUtilTimeout: 3000,
  // Supprimer totalement le dump du DOM
  getElementError: (message) => {
    const raw = String(message ?? "");
    // Remove everything after the roles section if present
    const trimmed = raw.replace(
      /\n\nHere are the accessible roles:[\s\S]*$/m,
      ""
    );
    // Keep just the first line (usually “Unable to find …”)
    const firstLine = trimmed.split("\n")[0].trim() || "Testing Library error";
    const err = new Error(firstLine);
    // Optionally also trim the stack so Vitest prints only one line
    err.stack = firstLine;
    return err;
  },
});
