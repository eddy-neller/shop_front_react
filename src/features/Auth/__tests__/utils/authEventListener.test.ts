import { vi } from "vitest";

import {
  removeAuthLogoutListener,
  setupAuthLogoutListener,
} from "@/features/Auth/utils/authEventListener";

describe("setupAuthLogoutListener", () => {
  const setup = () => {
    const handler = vi.fn();
    setupAuthLogoutListener(handler);
    return handler;
  };

  afterEach(() => {
    removeAuthLogoutListener();
  });

  it("should pass the reason when it is a string", () => {
    const handler = setup();

    window.dispatchEvent(
      new CustomEvent("auth:logout", { detail: { reason: "expired" } })
    );

    expect(handler).toHaveBeenCalledWith("expired");
  });

  it("should pass undefined when the reason is not a string", () => {
    const handler = setup();

    window.dispatchEvent(
      new CustomEvent("auth:logout", { detail: { reason: 401 } })
    );

    expect(handler).toHaveBeenCalledWith(undefined);
  });

  it("should pass undefined for an event without detail", () => {
    const handler = setup();

    window.dispatchEvent(new Event("auth:logout"));

    expect(handler).toHaveBeenCalledWith(undefined);
  });
});
