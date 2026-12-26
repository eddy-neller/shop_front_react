import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import i18n from "@/i18n";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { reloadPage } from "@/lib/utils/reloadPage";

vi.mock("@/lib/utils/reloadPage", () => ({ reloadPage: vi.fn() }));

const { broken } = vi.hoisted(() => ({
  broken: { page: false, layout: false },
}));

vi.mock("@/pages/AboutPage", () => ({
  default: () => {
    if (broken.page) throw new Error("page crash");
    return <h1>About works</h1>;
  },
}));

vi.mock("@/components/layout/Footer", () => ({
  default: () => {
    if (broken.layout) throw new Error("layout crash");
    return <footer>Footer works</footer>;
  },
}));

// Le fichier de la page n'existe plus sur le serveur.
vi.mock("@/features/Gallery/pages/GalleryPage", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

describe("RouteErrorPage", () => {
  const findErrorTitle = () =>
    screen.findByText("This page could not be displayed", {
      selector: '[data-slot="card-description"]',
    });

  beforeEach(() => {
    broken.page = false;
    broken.layout = false;
    // React et le routeur écrivent chaque erreur interceptée dans la console.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  describe("when a page crashes", () => {
    beforeEach(() => {
      broken.page = true;
    });

    it("should replace the page and keep the layout", async () => {
      renderPage("/about");

      expect(await findErrorTitle()).toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent(
        /an unexpected error occurred/i
      );
      expect(screen.getByRole("banner")).toBeInTheDocument();
      expect(screen.getByText("Footer works")).toBeInTheDocument();
      await waitFor(() => expect(document.title).toBe("E.N Develop - Error"));
    });

    it("should name the error in the breadcrumb", async () => {
      renderPage("/about");

      const breadcrumb = await screen.findByRole("navigation", {
        name: /breadcrumb/i,
      });
      expect(
        await within(breadcrumb).findByText("This page could not be displayed")
      ).toBeInTheDocument();
    });

    it("should be translated", async () => {
      await i18n.changeLanguage("fr");
      renderPage("/about");

      expect(
        await screen.findByRole("button", { name: "Recharger la page" })
      ).toBeInTheDocument();
    });

    it("should leave the error behind on the next page", async () => {
      const { router } = renderPage("/about");
      await findErrorTitle();

      await act(() => router.navigate("/does-not-exist"));

      expect(await screen.findByText("404")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("should show the stack in development only", async () => {
      const { unmount } = renderPage("/about");
      await findErrorTitle();
      expect(screen.getByText(/page crash/)).toBeInTheDocument();
      unmount();

      vi.stubEnv("DEV", false);
      renderPage("/about");
      await findErrorTitle();
      expect(screen.queryByText(/page crash/)).not.toBeInTheDocument();
    });
  });

  it("should reload the page on demand", async () => {
    const user = userEvent.setup();
    broken.page = true;
    renderPage("/about");

    await user.click(
      await screen.findByRole("button", { name: /reload the page/i })
    );

    expect(reloadPage).toHaveBeenCalledOnce();
  });

  it("should handle a page whose file cannot be loaded", async () => {
    const { router } = renderPage("/does-not-exist");
    await screen.findByText("404");

    await act(() => router.navigate("/gallery"));

    expect(await findErrorTitle()).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("should still offer a way out when the layout itself crashes", async () => {
    broken.layout = true;
    renderPage("/about");

    expect(await findErrorTitle()).toBeInTheDocument();
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute(
      "href",
      "/"
    );
  });
});
