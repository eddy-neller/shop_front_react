import { describe, expect, it, afterEach, beforeEach, vi } from "vitest";
import {
  AxiosError,
  AxiosHeaders,
  CanceledError,
  type AxiosAdapter,
  type AxiosRequestConfig,
} from "axios";
import { ERROR_CODES } from "@/lib/utils/errorCodes";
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

  it("should still request logout for an expired token", async () => {
    const onLogout = vi.fn();
    window.addEventListener("auth:logout", onLogout);

    try {
      await expect(
        httpClient.get("/community/partners", {
          adapter: async (config) => {
            throw new AxiosError(
              "Unauthorized",
              "ERR_BAD_REQUEST",
              config,
              null,
              {
                data: { message: ERROR_CODES.JWT.EXPIRED_TOKEN },
                status: 401,
                statusText: "Unauthorized",
                headers: {},
                config,
              }
            );
          },
        })
      ).rejects.toBeInstanceOf(AxiosError);

      expect(onLogout).toHaveBeenCalledWith(
        expect.objectContaining({ detail: { reason: "expired" } })
      );
    } finally {
      window.removeEventListener("auth:logout", onLogout);
    }
  });

  it("should close the session on a 401 without a known code", async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, "jwt-token");
    localStorage.setItem(`${AUTH_STORAGE_KEY}_state`, "{}");

    await expect(
      httpClient.get("/community/partners", {
        adapter: async (config) => {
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
      })
    ).rejects.toBeInstanceOf(AxiosError);

    expect(getAuthToken()).toBeNull();
    expect(localStorage.getItem(`${AUTH_STORAGE_KEY}_state`)).toBeNull();
  });
});
