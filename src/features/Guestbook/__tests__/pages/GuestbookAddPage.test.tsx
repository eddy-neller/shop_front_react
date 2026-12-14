import "@/lib/utils/tests/mocks/mockToastHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type Mock } from "vitest";
import { renderPage } from "@/lib/utils/tests/renderPage";
import rawSignatures from "@/features/Guestbook/__tests__/fixtures/signatures.json";
import rawSignature from "@/features/Guestbook/__tests__/fixtures/signature-short.json";
import type { Signature } from "@/features/Guestbook/types/signature";

vi.mock("@/features/Guestbook/lib/api/signatures", () => ({
  getSignatures: vi.fn(),
  addSignature: vi.fn(),
}));

import {
  addSignature,
  getSignatures,
} from "@/features/Guestbook/lib/api/signatures";

const mockGetSignatures = getSignatures as Mock;
const mockAddSignature = addSignature as Mock;
const signatures = (rawSignatures as Signature[]).slice(0, 5);
const newSignature: Signature = rawSignature;

describe("GuestbookAddPage", () => {
  const setup = () => renderPage("/guestbook/add");

  it("should set the page title", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - Guestbook - Add a message");
    });
  });

  it("should render the breadcrumb with a link back to the guestbook", async () => {
    setup();

    const breadcrumb = await screen.findByRole("navigation", {
      name: /breadcrumb/i,
    });
    expect(
      await within(breadcrumb).findByRole("link", { name: "Guestbook" })
    ).toHaveAttribute("href", "/guestbook");
    expect(within(breadcrumb).getByText("Add a message")).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("should show the new message on the guestbook after signing it", async () => {
    const user = userEvent.setup();
    mockAddSignature.mockResolvedValueOnce(newSignature);
    mockGetSignatures.mockResolvedValue({
      items: [newSignature, ...signatures],
      totalItems: 6,
      totalPages: 1,
    });
    const { router } = setup();

    await user.type(await screen.findByLabelText("Name"), newSignature.auteur);
    await user.type(screen.getByLabelText("Message"), newSignature.message);
    await user.click(
      screen.getByRole("button", { name: /sign the guestbook/i })
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/guestbook");
    });
    const list = await screen.findByRole("list", {
      name: "Guestbook messages",
    });
    expect(within(list).getByText(newSignature.message)).toBeInTheDocument();
  });
});
