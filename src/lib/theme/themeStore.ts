// Thème jour/nuit : le choix enregistré, sinon la préférence du système.
// La classe sur <html> est posée avant le premier rendu par le script
// d'index.html (même clé), puis tenue à jour ici.
export const THEME_STORAGE_KEY = "theme";

export type Theme = "light" | "dark";

type Listener = () => void;

const DARK_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<Listener>();
let systemQuery: MediaQueryList | null = null;
// Choix gardé en mémoire quand le stockage le refuse (navigation privée).
let unsavedChoice: Theme | null = null;

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark";

const readChoice = (): Theme | null => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(stored)) return stored;
  } catch {
    // stockage indisponible : choix en mémoire
  }
  return unsavedChoice;
};

const prefersDark = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia(DARK_QUERY).matches;

export const getTheme = (): Theme =>
  readChoice() ?? (prefersDark() ? "dark" : "light");

const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
};

const notify = () => {
  applyTheme(getTheme());
  listeners.forEach((listener) => listener());
};

// Un choix fait dans un autre onglet arrive par `storage`.
const onStorage = (event: StorageEvent) => {
  if (event.key === null || event.key === THEME_STORAGE_KEY) notify();
};

// Sans choix enregistré, le site suit le système quand il change.
const onSystemChange = () => {
  if (!readChoice()) notify();
};

export const subscribe = (listener: Listener) => {
  if (listeners.size === 0) {
    window.addEventListener("storage", onStorage);
    if (typeof window.matchMedia === "function") {
      systemQuery = window.matchMedia(DARK_QUERY);
      systemQuery.addEventListener("change", onSystemChange);
    }
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
      systemQuery?.removeEventListener("change", onSystemChange);
      systemQuery = null;
    }
  };
};

export const setTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // stockage refusé : le choix vaut pour cette visite
    unsavedChoice = theme;
  }
  notify();
};
