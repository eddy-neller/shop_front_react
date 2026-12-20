import { act, renderHook } from "@testing-library/react";
import { makeJwt } from "@/lib/utils/tests/makeJwt";
import { AUTH_STORAGE_KEY, signIn, signOut } from "@/lib/auth/authSession";
import {
  useAuthUser,
  useIsAuthenticated,
} from "@/features/Auth/hooks/useAuthSession";

const USER_ID = "33333333-3333-3333-3333-333333333333";

describe("useAuthSession", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should report a guest without a session", () => {
    const { result } = renderHook(() => ({
      isAuthenticated: useIsAuthenticated(),
      user: useAuthUser(),
    }));

    expect(result.current).toEqual({ isAuthenticated: false, user: null });
  });

  it("should re-render on sign in and sign out", () => {
    const { result } = renderHook(() => ({
      isAuthenticated: useIsAuthenticated(),
      user: useAuthUser(),
    }));

    act(() => {
      signIn(makeJwt({ sub: USER_ID, roles: ["ROLE_MODERATEUR"] }));
    });
    expect(result.current).toEqual({
      isAuthenticated: true,
      user: { id: USER_ID, roles: ["ROLE_MODERATEUR"] },
    });

    act(() => {
      signOut();
    });
    expect(result.current).toEqual({ isAuthenticated: false, user: null });
  });

  it("should treat an expired token as signed out", () => {
    localStorage.setItem(AUTH_STORAGE_KEY, makeJwt({ expiresIn: -60 }));

    const { result } = renderHook(() => useIsAuthenticated());

    expect(result.current).toBe(false);
  });

  it("should follow a sign out made in another tab", () => {
    signIn(makeJwt({ sub: USER_ID }));
    const { result } = renderHook(() => useAuthUser());
    expect(result.current?.id).toBe(USER_ID);

    act(() => {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      window.dispatchEvent(
        new StorageEvent("storage", { key: AUTH_STORAGE_KEY })
      );
    });

    expect(result.current).toBeNull();
  });
});
