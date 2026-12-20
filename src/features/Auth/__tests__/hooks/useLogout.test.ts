import {
  galleryKeys,
  jukeboxKeys,
  partnerKeys,
  surveyKeys,
} from "@/lib/utils/queryKeys";
import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { navigate } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { signOut } from "@/lib/utils/tests/mocks/mockAuthHelper";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import { useLogout } from "@/features/Auth/hooks/useLogout";
import * as queryKeys from "@/lib/utils/queryKeys";

describe("useLogout", () => {
  const setup = () => renderHookTest({ useHook: () => useLogout() });

  beforeEach(() => {
    signOut.mockReturnValue(true);
  });

  // Une famille dont une clé prend `userId` porte des données d'un compte ;
  // userKeys aussi (`me()`), sans paramètre. Une nouvelle famille de ce genre
  // oubliée dans useLogout ferait échouer ce test.
  const userScopedFamilies = Object.entries(queryKeys).filter(
    ([name, family]) =>
      name === "userKeys" ||
      Object.values(family as Record<string, unknown>).some(
        (factory) =>
          typeof factory === "function" &&
          /^\(?\s*userId\b/.test(Function.prototype.toString.call(factory))
      )
  );

  it("should find the user-scoped key families", () => {
    expect(userScopedFamilies.map(([name]) => name)).toEqual(
      expect.arrayContaining([
        "userKeys",
        "cartKeys",
        "shopKeys",
        "partnerKeys",
      ])
    );
  });

  it.each(userScopedFamilies)(
    "should purge every %s query on logout",
    (_name, family) => {
      const { result, queryClient } = setup();
      const key = [...family.all, "probe"];
      queryClient.setQueryData(key, { private: true });

      result.current.logout();

      expect(queryClient.getQueryData(key)).toBeUndefined();
    }
  );

  it("should purge private partner data on logout", () => {
    const { result, queryClient } = setup();
    const key = partnerKeys.partner("user-a", "partner-id");
    queryClient.setQueryData(key, { published: false });
    result.current.logout();
    expect(queryClient.getQueryData(key)).toBeUndefined();
  });

  it("should purge the unpublished surveys an administrator read", () => {
    const { result, queryClient } = setup();
    const key = surveyKeys.question("admin-id", "question-id");
    queryClient.setQueryData(key, { published: false });
    result.current.logout();
    expect(queryClient.getQueryData(key)).toBeUndefined();
  });

  it("should purge the gallery data an administrator read", () => {
    const { result, queryClient } = setup();
    const key = galleryKeys.category("admin-id", "category-id");
    queryClient.setQueryData(key, { id: "category-id" });
    result.current.logout();
    expect(queryClient.getQueryData(key)).toBeUndefined();
  });

  it("should purge the jukebox data an administrator read", () => {
    const { result, queryClient } = setup();
    const key = jukeboxKeys.category("admin-id", "category-id");
    queryClient.setQueryData(key, { id: "category-id" });
    result.current.logout();
    expect(queryClient.getQueryData(key)).toBeUndefined();
  });

  it("should return logout function", () => {
    const { result } = setup();

    expect(result.current.logout).toBeDefined();
    expect(typeof result.current.logout).toBe("function");
  });

  it("should return clearAndRedirect function", () => {
    const { result } = setup();

    expect(result.current.clearAndRedirect).toBeDefined();
    expect(typeof result.current.clearAndRedirect).toBe("function");
  });

  it("should call signOut, remove queries and navigate when logout is called", () => {
    const { result } = setup();

    result.current.logout();

    expect(signOut).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith("/login", { replace: true });
  });

  it("should not display toast when logout is called manually without reason", () => {
    const { result } = setup();

    result.current.logout();

    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.warning).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(toast.info).not.toHaveBeenCalled();
  });

  it.each([
    [
      "expired",
      "Session expirée",
      "Votre session a expiré. Veuillez vous reconnecter.",
    ],
    [
      "invalid",
      "Session invalide",
      "Votre session n'est plus valide. Veuillez vous reconnecter.",
    ],
  ])(
    "should warn about an %s session, then sign out and redirect",
    (reason, title, description) => {
      const { result } = setup();

      result.current.clearAndRedirect(reason);

      expect(toast.warning).toHaveBeenCalledWith(title, { description });
      expect(signOut).toHaveBeenCalled();
      expect(navigate).toHaveBeenCalledWith("/login", { replace: true });
    }
  );

  it("should stay silent for an unknown reason", () => {
    const { result } = setup();

    result.current.clearAndRedirect("unknown_reason");

    expect(toast.warning).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(signOut).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith("/login", { replace: true });
  });

  it("should handle multiple logout calls without issues", () => {
    const { result } = setup();

    result.current.logout();
    result.current.logout();

    expect(signOut).toHaveBeenCalledTimes(2);
    expect(navigate).toHaveBeenCalledTimes(2);
  });
});
