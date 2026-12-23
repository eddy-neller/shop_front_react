import { waitFor } from "@testing-library/react";
import { AxiosError } from "axios";
import { useQuery } from "@tanstack/react-query";
import { vi } from "vitest";
import {
  createQueryClient,
  DEFAULT_STALE_TIME,
  shouldRetryQuery,
} from "@/lib/api/queryClient";
import {
  makeAxiosError,
  makeRateLimitError429,
} from "@/lib/utils/tests/axiosHelper";
import { renderHookTest } from "@/lib/utils/tests/renderHook";

describe("queryClient", () => {
  describe("shouldRetryQuery", () => {
    it.each([400, 401, 403, 404, 409, 422])(
      "should not retry a request refused with a %i",
      (status) => {
        expect(shouldRetryQuery(0, makeAxiosError(status, "", {}))).toBe(false);
      }
    );

    it("should not insist when the rate limit is reached", () => {
      expect(shouldRetryQuery(0, makeRateLimitError429())).toBe(false);
    });

    it("should not retry an error raised by the front", () => {
      expect(shouldRetryQuery(0, new TypeError("bad data"))).toBe(false);
    });

    it.each([
      ["a server error", makeAxiosError(503, "Service Unavailable", {})],
      ["a network failure", new AxiosError("Network Error", "ERR_NETWORK")],
    ])("should retry %s three times", (_label, error) => {
      expect([0, 1, 2, 3].map((n) => shouldRetryQuery(n, error))).toEqual([
        true,
        true,
        true,
        false,
      ]);
    });
  });

  it("should show a missing resource after a single request", async () => {
    const queryFn = vi
      .fn()
      .mockRejectedValue(makeAxiosError(404, "Not Found", {}));
    const { result } = renderHookTest({
      useHook: () => useQuery({ queryKey: ["missing"], queryFn }),
      queryClient: createQueryClient(),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  describe("coming back to a page", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it.each([
      ["reuse recent data", DEFAULT_STALE_TIME - 1, 1],
      ["refresh older data", DEFAULT_STALE_TIME, 2],
    ])("should %s", async (_label, elapsed, calls) => {
      const now = Date.now();
      vi.useFakeTimers({ toFake: ["Date"], now });
      const queryFn = vi.fn().mockResolvedValue("data");
      const queryClient = createQueryClient();
      const open = () =>
        renderHookTest({
          useHook: () => useQuery({ queryKey: ["page"], queryFn }),
          queryClient,
        });

      const first = open();
      await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
      first.unmount();
      vi.setSystemTime(now + elapsed);

      const second = open();
      expect(second.result.current.data).toBe("data");
      await waitFor(() =>
        expect(second.result.current.fetchStatus).toBe("idle")
      );
      expect(queryFn).toHaveBeenCalledTimes(calls);
    });
  });
});
