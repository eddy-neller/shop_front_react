import { waitFor } from "@testing-library/react";
import { AxiosError } from "axios";
import { useQuery } from "@tanstack/react-query";
import { vi } from "vitest";
import { createQueryClient, shouldRetryQuery } from "@/lib/api/queryClient";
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
});
