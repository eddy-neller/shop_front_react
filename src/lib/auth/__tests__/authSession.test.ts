import { vi } from "vitest";
import { makeJwt } from "@/lib/utils/tests/makeJwt";
import {
  AUTH_STORAGE_KEY,
  clearExpiredSession,
  getAuthToken,
  getSession,
  getStoredSession,
  signIn,
  signOut,
  subscribe,
} from "@/lib/auth/authSession";

const USER_ID = "22222222-2222-2222-2222-222222222222";

describe("authSession", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("signIn", () => {
    it("should store the token and expose the session user", () => {
      const token = makeJwt({ sub: USER_ID, roles: ["ROLE_ADMIN"] });

      expect(signIn(token)).toBe(true);

      expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBe(token);
      expect(getSession()).toMatchObject({
        token,
        user: { id: USER_ID, roles: ["ROLE_ADMIN"] },
      });
    });

    it("should refuse an unreadable token and store nothing", () => {
      expect(signIn("not-a-jwt")).toBe(false);
      expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    });

    it("should refuse a token without the expected claims", () => {
      const token = makeJwt({ roles: "ROLE_USER" as unknown as string[] });

      expect(signIn(token)).toBe(false);
    });

    it("should return false when the storage refuses the write", () => {
      const setItem = vi
        .spyOn(Storage.prototype, "setItem")
        .mockImplementation(() => {
          throw new Error("quota");
        });

      expect(signIn(makeJwt())).toBe(false);
      setItem.mockRestore();
    });
  });

  describe("getSession", () => {
    it("should return null without a token", () => {
      expect(getSession()).toBeNull();
    });

    it("should return null for an expired token but keep it as stored", () => {
      localStorage.setItem(AUTH_STORAGE_KEY, makeJwt({ expiresIn: -60 }));

      expect(getSession()).toBeNull();
      expect(getStoredSession()).not.toBeNull();
    });

    it("should return the same object while the token does not change", () => {
      signIn(makeJwt());

      expect(getSession()).toBe(getSession());
    });

    it("should read a token written by another tab", () => {
      const token = makeJwt({ sub: USER_ID });
      localStorage.setItem(AUTH_STORAGE_KEY, token);

      expect(getSession()?.user.id).toBe(USER_ID);
    });
  });

  describe("signOut", () => {
    it("should remove the token and the keys react-auth-kit left", () => {
      signIn(makeJwt());
      localStorage.setItem(`${AUTH_STORAGE_KEY}_type`, "Bearer");
      localStorage.setItem(`${AUTH_STORAGE_KEY}_state`, "{}");

      signOut();

      expect(getAuthToken()).toBeNull();
      expect(localStorage.getItem(`${AUTH_STORAGE_KEY}_type`)).toBeNull();
      expect(localStorage.getItem(`${AUTH_STORAGE_KEY}_state`)).toBeNull();
      expect(getSession()).toBeNull();
    });
  });

  describe("subscribe", () => {
    it("should notify on sign in and sign out", () => {
      const listener = vi.fn();
      const unsubscribe = subscribe(listener);

      signIn(makeJwt());
      signOut();

      expect(listener).toHaveBeenCalledTimes(2);
      unsubscribe();
    });

    it("should stop notifying once unsubscribed", () => {
      const listener = vi.fn();
      subscribe(listener)();

      signIn(makeJwt());

      expect(listener).not.toHaveBeenCalled();
    });

    it("should notify when another tab changes the session", () => {
      const listener = vi.fn();
      const unsubscribe = subscribe(listener);

      window.dispatchEvent(
        new StorageEvent("storage", { key: AUTH_STORAGE_KEY })
      );
      window.dispatchEvent(new StorageEvent("storage", { key: null }));
      window.dispatchEvent(new StorageEvent("storage", { key: "i18nextLng" }));

      expect(listener).toHaveBeenCalledTimes(2);
      unsubscribe();
    });

    describe("expiry", () => {
      beforeEach(() => {
        vi.useFakeTimers();
      });
      afterEach(() => {
        vi.useRealTimers();
      });

      it("should notify when the session expires", () => {
        signIn(makeJwt({ expiresIn: 60 }));
        const listener = vi.fn();
        const unsubscribe = subscribe(listener);

        vi.advanceTimersByTime(59_000);
        expect(listener).not.toHaveBeenCalled();
        expect(getSession()).not.toBeNull();

        vi.advanceTimersByTime(1_000);
        expect(listener).toHaveBeenCalledTimes(1);
        expect(getSession()).toBeNull();
        unsubscribe();
      });

      it("should follow the new token after a sign-in", () => {
        signIn(makeJwt({ expiresIn: 60 }));
        const listener = vi.fn();
        const unsubscribe = subscribe(listener);

        signIn(makeJwt({ expiresIn: 600 }));
        listener.mockClear();
        vi.advanceTimersByTime(60_000);

        expect(listener).not.toHaveBeenCalled();
        unsubscribe();
      });

      it("should leave no timer once nobody listens", () => {
        signIn(makeJwt({ expiresIn: 60 }));
        // jsdom programme lui-même l'émission de l'événement `storage`.
        const before = vi.getTimerCount();

        const unsubscribe = subscribe(vi.fn());
        expect(vi.getTimerCount()).toBe(before + 1);
        unsubscribe();

        expect(vi.getTimerCount()).toBe(before);
      });
    });
  });

  describe("clearExpiredSession", () => {
    it("should forget an expired token", () => {
      localStorage.setItem(AUTH_STORAGE_KEY, makeJwt({ expiresIn: -60 }));

      clearExpiredSession();

      expect(getAuthToken()).toBeNull();
    });

    it("should forget an unreadable token", () => {
      localStorage.setItem(AUTH_STORAGE_KEY, "garbage");

      clearExpiredSession();

      expect(getAuthToken()).toBeNull();
    });

    it("should keep a valid session", () => {
      const token = makeJwt();
      signIn(token);

      clearExpiredSession();

      expect(getAuthToken()).toBe(token);
    });
  });
});
