import { screen, waitFor, within } from "@testing-library/react";
import { type Mock } from "vitest";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawSignatures from "@/features/Guestbook/__tests__/fixtures/signatures.json";
import type { Signature } from "@/features/Guestbook/types/signature";

vi.mock("@/features/Guestbook/lib/api/signatures", () => ({
  getSignatures: vi.fn(),
  addSignature: vi.fn(),
}));

import { getSignatures } from "@/features/Guestbook/lib/api/signatures";

const mockGetSignatures = getSignatures as Mock;
const signatures = (rawSignatures as Signature[]).slice(0, 6);

describe("GuestbookHomePage", () => {
  const setup = () => renderPage("/guestbook");

  beforeEach(() => {
    mockGetSignatures.mockResolvedValue({
      items: signatures,
      totalItems: 30,
      totalPages: 5,
    });
  });

  it("should set the page title", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - Guestbook");
    });
  });

  it("should render the header and the breadcrumb", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Guestbook" })
    ).toBeInTheDocument();

    const breadcrumb = screen.getByRole("navigation", { name: /breadcrumb/i });
    expect(within(breadcrumb).getByText("Guestbook")).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("should link to the add message page", async () => {
    setup();

    expect(
      await screen.findByRole("link", { name: "Add a message" })
    ).toHaveAttribute("href", "/guestbook/add");
  });

  it("should list the first page of messages", async () => {
    setup();

    const list = await screen.findByRole("list", {
      name: "Guestbook messages",
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);
    expect(mockGetSignatures).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, order: { createdAt: "desc" } })
    );
  });

  it("should show an error card when the messages cannot be loaded", async () => {
    mockGetSignatures.mockRejectedValue(
      makeAxiosError(500, "Internal Server Error", {})
    );
    setup();

    expect(
      await screen.findByText("Error loading the guestbook messages.")
    ).toBeInTheDocument();
  });
});
