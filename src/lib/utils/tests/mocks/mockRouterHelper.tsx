import { vi } from "vitest";
import type { ComponentProps } from "react";
import type { Location as RouterLocation, To } from "react-router";

export const navigate = vi.fn();

// fabrique une Location avec des valeurs par défaut
const makeLocation = (over: Partial<RouterLocation> = {}): RouterLocation => ({
  pathname: "/",
  search: "",
  hash: "",
  state: null,
  key: "test",
  ...over,
});

// vi.fn qui RETOURNE une Location
export const location = vi.fn<() => RouterLocation>(() => makeLocation());

// helper pour ajuster la valeur retournée par useLocation()
export const setLocation = (over: Partial<RouterLocation>) => {
  location.mockReturnValue(makeLocation(over));
};

// Mock pour useSearchParams
export const useSearchParams = vi.fn(() => [new URLSearchParams(), vi.fn()]);

// helper pour ajuster la valeur retournée par useSearchParams()
export const setSearchParams = (searchParams: string) => {
  useSearchParams.mockReturnValue([new URLSearchParams(searchParams), vi.fn()]);
};

vi.mock("react-router", async () => {
  const actual =
    await vi.importActual<typeof import("react-router")>("react-router");

  // ⬇⬇ garde onClick, className, id, etc.
  type AnchorProps = Omit<ComponentProps<"a">, "href"> & { to: To };

  // Comme le vrai Link : transmet sa ref (les composants Radix en `asChild`
  // y placent le focus) et appelle onClick AVANT preventDefault (Radix ignore
  // un clic déjà empêché, ce qui bloquerait par exemple SheetClose).
  const Anchor = ({ to, children, onClick, ref, ...rest }: AnchorProps) => {
    const href = typeof to === "string" ? to : (to.pathname ?? "#");
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e); // ⬅️ déclenche tes handlers (closeAuthNow, etc.)
      e.preventDefault(); // ⬅️ empêche jsdom de "naviguer"
    };

    return (
      <a ref={ref} href={href} onClick={handleClick} {...rest}>
        {children}
      </a>
    );
  };

  return {
    ...actual,
    Link: Anchor,
    NavLink: Anchor,
    useNavigate: () => navigate,
    useLocation: () => location(),
    useSearchParams: () => useSearchParams(),
    // Le vrai lit le routeur, absent ici.
    useNavigationType: () => "PUSH",
  };
});
