import { act, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import i18n from "@/i18n";
import { renderPage } from "@/lib/utils/tests/renderPage";

describe("NavigationProgress", () => {
  // La page suivante attend ses traductions jusqu'à l'appel de `arrive`/`fail`.
  const openSlowPage = async () => {
    const { router } = renderPage("/about");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    let resolve = () => {};
    let reject: (reason: Error) => void = () => {};
    vi.spyOn(i18n, "loadNamespaces").mockReturnValue(
      new Promise<void>((onArrival, onFailure) => {
        resolve = onArrival;
        reject = onFailure;
      })
    );
    act(() => void router.navigate("/does-not-exist"));

    return {
      arrive: () => act(() => resolve()),
      fail: () => act(() => reject(new Error("offline"))),
    };
  };

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should show while the next page loads, over the current one", async () => {
    const { arrive } = await openSlowPage();

    expect(
      await screen.findByRole("progressbar", { name: "Loading..." })
    ).toBeInTheDocument();
    expect(screen.queryByText("404")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();

    await arrive();
    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("should leave when the page cannot be loaded", async () => {
    const { fail } = await openSlowPage();
    await screen.findByRole("progressbar");

    await fail();

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
    );
  });
});
