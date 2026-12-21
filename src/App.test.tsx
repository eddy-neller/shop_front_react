import { render, screen } from "@testing-library/react";
import { Route } from "react-router";
import { vi } from "vitest";

vi.mock("@/features/Auth/hooks/useAuthSession", () => ({
  useAuthSession: vi.fn(() => null),
  useIsAuthenticated: vi.fn(() => false),
  useAuthUser: vi.fn(() => null),
}));
vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual("@tanstack/react-query");
  return {
    ...actual,
    useQueryClient: vi.fn(() => ({
      removeQueries: vi.fn(),
      invalidateQueries: vi.fn(),
      setQueryData: vi.fn(),
      getQueryData: vi.fn(),
    })),
  };
});
vi.mock("react-helmet-async", () => ({
  HelmetProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="helmet-provider">{children}</div>
  ),
  Helmet: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/contexts/BreadcrumbContext", () => ({
  BreadcrumbProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="breadcrumb-provider">{children}</div>
  ),
  useBreadcrumb: vi.fn(() => ({ setBreadcrumbItems: vi.fn() })),
  useBreadcrumbItems: vi.fn(() => []),
}));
vi.mock("@/contexts/AbilityContext", () => ({
  AbilityProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="ability-provider">{children}</div>
  ),
  useAbility: vi.fn(() => ({
    can: vi.fn(),
    cannot: vi.fn(),
    update: vi.fn(),
    rules: [],
  })),
  Can: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/routes", () => ({
  default: (
    <Route>
      <Route path="/" element={<div data-testid="home-page">Home Page</div>} />
      <Route
        path="/about"
        element={<div data-testid="about-page">About Page</div>}
      />
    </Route>
  ),
}));

// Import dynamique : App construit le routeur au chargement, ce qui lance la
// fabrique du mock de @/routes. Importé en tête, App la lance avant que l'import
// du runtime JSX (ajouté après les nôtres par la transformation Oxc) ne soit
// initialisé.
const { default: App } = await import("@/App");

describe("App", () => {
  const setup = () => {
    render(<App />);
  };

  it("should render without crashing", () => {
    setup();

    expect(screen.getByTestId("ability-provider")).toBeInTheDocument();
  });

  it("should render routes content", () => {
    setup();

    expect(screen.getByTestId("home-page")).toBeInTheDocument();
    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });
});
