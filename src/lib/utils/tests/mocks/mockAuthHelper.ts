import { vi } from "vitest";

// Espions des fonctions qui ouvrent et ferment la session ; le reste du store
// (lecture du jeton) reste réel.
const { signIn, signOut } = vi.hoisted(() => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
}));
export { signIn, signOut };

vi.mock("@/features/Auth/hooks/useAuthSession", () => ({
  useAuthSession: vi.fn(),
  useAuthUser: vi.fn(),
  useIsAuthenticated: vi.fn(),
}));

vi.mock("@/lib/auth/authSession", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/authSession")>()),
  signIn,
  signOut,
}));
