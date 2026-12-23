import { vi } from "vitest";
import i18n from "@/i18n";
import { page } from "@/lib/utils/lazyPage";

const ForumPage = () => null;

describe("page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should ask for the translations without waiting for the code", () => {
    const loadNamespaces = vi.spyOn(i18n, "loadNamespaces");

    void page(() => new Promise(() => {}), "forum", "user")();

    expect(loadNamespaces).toHaveBeenCalledWith(["forum", "user"]);
  });

  it("should give the page once its translations are there", async () => {
    let translationsArrive = () => {};
    vi.spyOn(i18n, "loadNamespaces").mockReturnValue(
      new Promise((resolve) => {
        translationsArrive = resolve;
      })
    );
    const ready = vi.fn();

    const loading = page(
      () => Promise.resolve({ default: ForumPage }),
      "forum"
    )().then(ready);
    // Laisse au code le temps d'arriver seul.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ready).not.toHaveBeenCalled();

    translationsArrive();
    await loading;
    expect(ready).toHaveBeenCalledWith({ Component: ForumPage });
  });

  it("should report a page whose file cannot be loaded", async () => {
    const missing = new TypeError("Failed to fetch");

    await expect(page(() => Promise.reject(missing), "forum")()).rejects.toBe(
      missing
    );
  });
});
