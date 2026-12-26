import { act, renderHook } from "@testing-library/react";
import { getNow, MINUTE_MS } from "@/lib/time/clockStore";
import { useNow } from "@/lib/time/useNow";

describe("useNow", () => {
  const minuteStart = Date.parse("2026-01-01T12:00:00Z");

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(minuteStart + 45_000);
  });

  afterEach(() => vi.useRealTimers());

  it("should return the start of the current minute", () => {
    const { result } = renderHook(() => useNow());

    expect(result.current).toBe(minuteStart);
    expect(getNow()).toBe(minuteStart);
  });

  it("should move on when the minute changes, then every minute", () => {
    const { result } = renderHook(() => useNow());

    act(() => vi.advanceTimersByTime(14_999));
    expect(result.current).toBe(minuteStart);

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(minuteStart + MINUTE_MS);

    act(() => vi.advanceTimersByTime(MINUTE_MS));
    expect(result.current).toBe(minuteStart + 2 * MINUTE_MS);
  });

  it("should share one timer and stop it with the last reader", () => {
    const first = renderHook(() => useNow());
    const second = renderHook(() => useNow());
    expect(vi.getTimerCount()).toBe(1);

    first.unmount();
    expect(vi.getTimerCount()).toBe(1);
    act(() => vi.advanceTimersByTime(15_000));
    expect(second.result.current).toBe(minuteStart + MINUTE_MS);

    second.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
