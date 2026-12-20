import { describe, expect, it, afterEach, beforeEach, vi } from "vitest";
import {
  AxiosError,
  AxiosHeaders,
  CanceledError,
  type AxiosAdapter,
  type AxiosRequestConfig,
} from "axios";
import { makeJwt } from "@/lib/utils/tests/makeJwt";
import { readStringField } from "@/lib/utils/typeGuards";
import httpClient from "@/lib/api/httpClient";
import { AUTH_STORAGE_KEY, getAuthToken } from "@/lib/auth/authSession";

const captureHeadersAdapter = (
  onConfig: (config: AxiosRequestConfig) => void
) =>
  (async (config) => {
    onConfig(config);

    return {
      data: {},
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    };
  }) satisfies AxiosAdapter;

describe("httpClient", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("sends the bearer token when a user is authenticated", async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, "jwt-token");
    let authorization: string | undefined;

    await httpClient.get("/users/me", {
      adapter: captureHeadersAdapter((config) => {
        authorization =
          config.headers instanceof AxiosHeaders
            ? config.headers.get("Authorization")?.toString()
            : config.headers?.Authorization?.toString();
      }),
    });

    expect(authorization).toBe("Bearer jwt-token");
  });

  describe("bearer token scope", () => {
    const authorizationFor = async (url: string) => {
      let authorization: string | undefined;

      await httpClient.get(url, {
        adapter: captureHeadersAdapter((config) => {
          authorization =
            config.headers instanceof AxiosHeaders
              ? config.headers.get("Authorization")?.toString()
              : config.headers?.Authorization?.toString();
        }),
      });

      return authorization;
    };

    beforeEach(() => {
      localStorage.setItem(AUTH_STORAGE_KEY, "jwt-token");
    });

    it("should send the token to an absolute URL of the API", async () => {
      const url = `${window.location.origin}/api/users/me`;

      expect(await authorizationFor(url)).toBe("Bearer jwt-token");
    });

    it.each([
      "https://cdn.example.com/api/file.png",
      "//cdn.example.com/api/file.png",
      `${window.location.origin}/uploads/avatar.png`,
      `${window.location.origin}/apikeys`,
    ])("should not send the token to %s", async (url) => {
      expect(await authorizationFor(url)).toBeUndefined();
    });
  });

  it("should preserve the session when a query request is canceled", async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, "jwt-token");
    const onLogout = vi.fn();
    const controller = new AbortController();
    window.addEventListener("auth:logout", onLogout);

    try {
      // StrictMode peut démonter la page avant même l'envoi de la requête.
      controller.abort();
      await expect(
        httpClient.get("/community/partners", { signal: controller.signal })
      ).rejects.toMatchObject({ code: "ERR_CANCELED" });

      expect(onLogout).not.toHaveBeenCalled();
      expect(getAuthToken()).toBe("jwt-token");
    } finally {
      window.removeEventListener("auth:logout", onLogout);
    }
  });

  it("should preserve the session when an in-flight request is aborted", async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, "jwt-token");
    const onLogout = vi.fn();
    const controller = new AbortController();
    window.addEventListener("auth:logout", onLogout);

    try {
      const request = httpClient.get("/community/partners", {
        signal: controller.signal,
        adapter: (config) =>
          new Promise((_resolve, reject) => {
            config.signal?.addEventListener?.("abort", () => {
              reject(new CanceledError("canceled", config));
            });
            controller.abort();
          }),
      });

      await expect(request).rejects.toMatchObject({ code: "ERR_CANCELED" });
      expect(onLogout).not.toHaveBeenCalled();
      expect(getAuthToken()).toBe("jwt-token");
    } finally {
      window.removeEventListener("auth:logout", onLogout);
    }
  });

  describe("on a 401", () => {
    // Répond 401 avec le corps que renvoie LexikJWT, sans code exploitable.
    const reject401 = (url = "/community/partners") =>
      httpClient.get(url, {
        adapter: async (config) => {
          throw new AxiosError(
            "Unauthorized",
            "ERR_BAD_REQUEST",
            config,
            null,
            {
              data: { code: 401, message: "Invalid JWT Token" },
              status: 401,
              statusText: "Unauthorized",
              headers: {},
              config,
            }
          );
        },
      });

    const onLogout = vi.fn<(event: Event) => void>();
    beforeEach(() => {
      window.addEventListener("auth:logout", onLogout);
    });
    afterEach(() => {
      window.removeEventListener("auth:logout", onLogout);
    });

    const reasons = () =>
      onLogout.mock.calls.map(([event]) =>
        event instanceof CustomEvent
          ? readStringField(event.detail, "reason")
          : undefined
      );

    it("should end an expired session with the expired reason", async () => {
      localStorage.setItem(AUTH_STORAGE_KEY, makeJwt({ expiresIn: -60 }));

      await expect(reject401()).rejects.toBeInstanceOf(AxiosError);

      expect(reasons()).toEqual(["expired"]);
      expect(getAuthToken()).toBeNull();
    });

    it("should treat a token a few seconds from its exp as expired", async () => {
      localStorage.setItem(AUTH_STORAGE_KEY, makeJwt({ expiresIn: 10 }));

      await expect(reject401()).rejects.toBeInstanceOf(AxiosError);

      expect(reasons()).toEqual(["expired"]);
    });

    it("should end a valid-looking session the API rejects as invalid", async () => {
      localStorage.setItem(AUTH_STORAGE_KEY, makeJwt({ expiresIn: 3600 }));
      localStorage.setItem(`${AUTH_STORAGE_KEY}_state`, "{}");

      await expect(reject401()).rejects.toBeInstanceOf(AxiosError);

      expect(reasons()).toEqual(["invalid"]);
      expect(getAuthToken()).toBeNull();
      expect(localStorage.getItem(`${AUTH_STORAGE_KEY}_state`)).toBeNull();
    });

    it("should leave a guest alone when a request without a token is refused", async () => {
      await expect(reject401()).rejects.toBeInstanceOf(AxiosError);

      expect(onLogout).not.toHaveBeenCalled();
    });

    it("should keep a newer session when an older request is refused", async () => {
      localStorage.setItem(AUTH_STORAGE_KEY, makeJwt({ sub: "old" }));
      const newer = makeJwt({ sub: "new" });
      const request = httpClient.get("/community/partners", {
        adapter: async (config) => {
          // Un autre compte s'est connecté pendant la requête.
          localStorage.setItem(AUTH_STORAGE_KEY, newer);
          throw new AxiosError(
            "Unauthorized",
            "ERR_BAD_REQUEST",
            config,
            null,
            {
              data: {},
              status: 401,
              statusText: "Unauthorized",
              headers: {},
              config,
            }
          );
        },
      });
      await expect(request).rejects.toBeInstanceOf(AxiosError);

      expect(onLogout).not.toHaveBeenCalled();
      expect(getAuthToken()).toBe(newer);
    });

    it("should ignore a 401 from the login endpoint", async () => {
      localStorage.setItem(AUTH_STORAGE_KEY, makeJwt());

      await expect(reject401("/auth/login")).rejects.toBeInstanceOf(AxiosError);

      expect(onLogout).not.toHaveBeenCalled();
      expect(getAuthToken()).not.toBeNull();
    });
  });

  it("should keep the session on a network error", async () => {
    const token = makeJwt();
    localStorage.setItem(AUTH_STORAGE_KEY, token);
    const onLogout = vi.fn();
    window.addEventListener("auth:logout", onLogout);

    try {
      await expect(
        httpClient.get("/community/partners", {
          adapter: async (config) => {
            throw new AxiosError("Network Error", "ERR_NETWORK", config);
          },
        })
      ).rejects.toBeInstanceOf(AxiosError);

      expect(onLogout).not.toHaveBeenCalled();
      expect(getAuthToken()).toBe(token);
    } finally {
      window.removeEventListener("auth:logout", onLogout);
    }
  });
});
