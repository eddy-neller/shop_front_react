import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import rawSignature from "@/features/Guestbook/__tests__/fixtures/signature.json";
import rawShortSignature from "@/features/Guestbook/__tests__/fixtures/signature-short.json";
import type { Signature } from "@/features/Guestbook/types/signature";
import SignatureCard from "@/features/Guestbook/components/SignatureCard";

const longSignature: Signature = rawSignature;
const shortSignature: Signature = rawShortSignature;

describe("SignatureCard", () => {
  const setup = (signature: Signature) =>
    render(<SignatureCard signature={signature} />);

  it("should show the author and how long ago the message was posted", () => {
    setup(shortSignature);

    expect(screen.getByText(/^By marie\.l, .+ ago$/)).toBeInTheDocument();
  });

  it("should keep the age of the message up to date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse(shortSignature.createdAt) + 2 * 60_000);
    try {
      setup(shortSignature);
      expect(screen.getByText(/, 2 minutes ago$/)).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(60_000));

      expect(screen.getByText(/, 3 minutes ago$/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("should show a short message in full, without a toggle", () => {
    setup(shortSignature);

    expect(screen.getByText(shortSignature.message)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should fold a long message behind a toggle", async () => {
    const user = userEvent.setup();
    setup(longSignature);

    const toggle = screen.getByRole("button", { name: "Show more" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(longSignature.message)).not.toBeInTheDocument();
    expect(screen.getByText(/\.\.\.$/)).toBeInTheDocument();

    await user.click(toggle);

    expect(screen.getByText(longSignature.message)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
  });

  it("should collapse letters repeated to spam the guestbook", () => {
    setup({
      ...shortSignature,
      auteur: "maaaaaaaaarie",
      message: "Trooooooooop bien",
    });

    expect(screen.getByText(/^By marie, /)).toBeInTheDocument();
    expect(screen.getByText("Trop bien")).toBeInTheDocument();
  });
});
