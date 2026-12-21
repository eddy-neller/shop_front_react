import { act } from "@testing-library/react";
import { renderHook } from "@testing-library/react";
import {
  getTheme,
  setTheme,
  subscribe,
  THEME_STORAGE_KEY,
} from "@/lib/theme/themeStore";
import { useTheme } from "@/lib/theme/useTheme";

// matchMedia piloté par le test, pour simuler la préférence du système.
const mockSystemTheme = (dark: boolean) => {
  const changeListeners = new Set<() => void>();
  const state = { dark };

  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        get matches() {
          return state.dark;
        },
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: (_: string, listener: () => void) =>
          changeListeners.add(listener),
        removeEventListener: (_: string, listener: () => void) =>
          changeListeners.delete(listener),
        dispatchEvent: vi.fn(),
      }) as unknown as MediaQueryList
  );

  return {
    change: (nextDark: boolean) => {
      state.dark = nextDark;
      changeListeners.forEach((listener) => listener());
    },
    listenerCount: () => changeListeners.size,
  };
};

describe("themeStore", () => {
  beforeEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.className = "";
    document.documentElement.style.colorScheme = "";
  });

  afterEach(() => vi.restoreAllMocks());

  it("should follow the system preference when nothing was chosen", () => {
    mockSystemTheme(true);

    expect(getTheme()).toBe("dark");
  });

  it("should prefer the stored choice over the system preference", () => {
    mockSystemTheme(true);
    localStorage.setItem(THEME_STORAGE_KEY, "light");

    expect(getTheme()).toBe("light");
  });

  it("should ignore an unknown stored value", () => {
    mockSystemTheme(false);
    localStorage.setItem(THEME_STORAGE_KEY, "system");

    expect(getTheme()).toBe("light");
  });

  it("should store the choice and set the class on the document", () => {
    setTheme("dark");

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("should keep the choice for the visit when the storage refuses it", async () => {
    mockSystemTheme(false);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    // Module neuf : le choix gardé en mémoire ne fuit pas dans les autres tests.
    vi.resetModules();
    const store = await import("@/lib/theme/themeStore");

    store.setTheme("dark");

    expect(store.getTheme()).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("should follow a choice made in another tab", () => {
    mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());

    act(() => {
      localStorage.setItem(THEME_STORAGE_KEY, "dark");
      window.dispatchEvent(
        new StorageEvent("storage", { key: THEME_STORAGE_KEY })
      );
    });

    expect(result.current).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("should follow a system change when nothing was chosen", () => {
    const system = mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());

    act(() => system.change(true));

    expect(result.current).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("should stop listening to the system once the last reader leaves", () => {
    const system = mockSystemTheme(false);
    const unsubscribe = subscribe(() => {});

    expect(system.listenerCount()).toBe(1);
    unsubscribe();
    expect(system.listenerCount()).toBe(0);
  });
});
