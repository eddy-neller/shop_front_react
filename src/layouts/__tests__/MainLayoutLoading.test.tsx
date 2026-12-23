import "@/lib/utils/tests/mocks/mockAuthHelper";
import { use } from "react";
import { screen } from "@testing-library/react";
import { vi } from "vitest";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";

// Un composant dont les traductions n'arrivent jamais : il attend dans le
// `<Suspense>` le plus proche.
const { waiting, never } = vi.hoisted(() => ({
  waiting: { page: false, memberLinks: false },
  never: new Promise<void>(() => {}),
}));

vi.mock("@/pages/AboutPage", () => ({
  default: function AboutPage() {
    if (waiting.page) use(never);
    return <h1>About works</h1>;
  },
}));

vi.mock("@/features/Shop/components/Cart/CartBadge", () => ({
  default: function CartBadge() {
    if (waiting.memberLinks) use(never);
    return null;
  },
}));

describe("MainLayout while translations load", () => {
  beforeEach(() => {
    waiting.page = false;
    waiting.memberLinks = false;
    vi.mocked(useIsAuthenticated).mockReturnValue(false);
  });

  it("should keep the header and show a spinner while the page waits", async () => {
    waiting.page = true;
    renderPage("/about");

    expect(await screen.findByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("About works")).not.toBeInTheDocument();
  });

  it("should keep the page while the member's links wait", async () => {
    waiting.memberLinks = true;
    vi.mocked(useIsAuthenticated).mockReturnValue(true);
    renderPage("/about");

    expect(await screen.findByText("About works")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });
});
