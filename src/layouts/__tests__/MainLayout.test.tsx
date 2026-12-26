import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { signOut } from "@/lib/utils/tests/mocks/mockAuthHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { act, screen, waitFor, within } from "@testing-library/react";
import i18n from "@/i18n";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import { AUTH_STORAGE_KEY } from "@/lib/auth/authSession";
// L'accueil charge les dernières actualités.
vi.mock("@/features/News/lib/api/articles", () => ({
  getArticles: vi.fn().mockResolvedValue({
    items: [],
    totalItems: 0,
    totalPages: 1,
  }),
}));

describe("MainLayout", () => {
  const findBreadcrumb = async () =>
    screen.findByRole("navigation", { name: /breadcrumb/i });

  it("should start the breadcrumb with a link to the home page", async () => {
    renderPage("/about");

    const breadcrumb = await findBreadcrumb();
    expect(
      await within(breadcrumb).findByRole("link", { name: "Home" })
    ).toHaveAttribute("href", "/");
  });

  it("should translate the breadcrumb name and its home link", async () => {
    await i18n.changeLanguage("fr");
    renderPage("/about");

    const breadcrumb = await screen.findByRole("navigation", {
      name: "Fil d'Ariane",
    });
    expect(
      await within(breadcrumb).findByRole("link", { name: "Accueil" })
    ).toHaveAttribute("href", "/");
  });

  it("should render the hero instead of the breadcrumb on the home page", async () => {
    renderPage("/");

    expect(
      await screen.findByRole("heading", { level: 1, name: "E.N Develop" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument();
  });

  describe("session ended against the user's will", () => {
    const dispatchLogout = (reason: string) =>
      act(() => {
        window.dispatchEvent(
          new CustomEvent("auth:logout", { detail: { reason } })
        );
      });

    afterEach(() => {
      localStorage.clear();
    });

    it("should announce a token that expired during use", async () => {
      vi.mocked(useIsAuthenticated).mockReturnValue(false);
      localStorage.setItem(AUTH_STORAGE_KEY, "expired-token");

      const { router } = renderPage("/about");

      await waitFor(() =>
        expect(toast.warning).toHaveBeenCalledWith("Session expirée", {
          description: "Votre session a expiré. Veuillez vous reconnecter.",
        })
      );
      expect(signOut).toHaveBeenCalled();
      // La page de connexion se charge à la demande.
      await waitFor(() =>
        expect(router.state.location.pathname).toBe("/login")
      );
    });

    it("should stay silent when no token is left", async () => {
      vi.mocked(useIsAuthenticated).mockReturnValue(false);

      renderPage("/about");

      await findBreadcrumb();
      expect(toast.warning).not.toHaveBeenCalled();
    });

    it("should handle the logout event httpClient sends on a 401", async () => {
      const { router } = renderPage("/about");
      await findBreadcrumb();

      dispatchLogout("invalid");

      expect(toast.warning).toHaveBeenCalledWith("Session invalide", {
        description:
          "Votre session n'est plus valide. Veuillez vous reconnecter.",
      });
      expect(signOut).toHaveBeenCalled();
      await waitFor(() =>
        expect(router.state.location.pathname).toBe("/login")
      );
    });

    it("should stop listening once unmounted", async () => {
      const { unmount } = renderPage("/about");
      await findBreadcrumb();
      unmount();

      dispatchLogout("invalid");

      expect(toast.warning).not.toHaveBeenCalled();
    });
  });
});
