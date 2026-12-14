import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { navigate } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type Mock } from "vitest";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import {
  makeAxiosError,
  makeValidationError422,
} from "@/lib/utils/tests/axiosHelper";
import rawSignature from "@/features/Guestbook/__tests__/fixtures/signature-short.json";
import type { Signature } from "@/features/Guestbook/types/signature";

vi.mock("@/features/Guestbook/lib/api/signatures", () => ({
  addSignature: vi.fn(),
}));

import { addSignature } from "@/features/Guestbook/lib/api/signatures";
import SignatureAddForm from "@/features/Guestbook/components/SignatureAddForm";

const mockAddSignature = addSignature as Mock;
const signature: Signature = rawSignature;

describe("SignatureAddForm", () => {
  const setup = () => {
    renderComponentQuery(<SignatureAddForm />);

    return {
      authorInput: screen.getByLabelText("Name"),
      messageInput: screen.getByLabelText("Message"),
      submitButton: screen.getByRole("button", { name: /sign the guestbook/i }),
    };
  };

  const fillAndSubmit = async (author: string, message: string) => {
    const user = userEvent.setup();
    const { authorInput, messageInput, submitButton } = setup();

    await user.type(authorInput, author);
    await user.type(messageInput, message);
    await user.click(submitButton);
  };

  it("should render the author and message fields", () => {
    const { authorInput, messageInput } = setup();

    expect(authorInput).toHaveAttribute("placeholder", "Your name or nickname");
    expect(messageInput).toHaveAttribute("placeholder", "Your message");
  });

  describe("validation", () => {
    it("should show required field errors on empty submission", async () => {
      const user = userEvent.setup();
      const { submitButton } = setup();

      await user.click(submitButton);

      expect(
        await screen.findByText("Your name is required")
      ).toBeInTheDocument();
      expect(screen.getByText("The message is required")).toBeInTheDocument();
      expect(mockAddSignature).not.toHaveBeenCalled();
    });

    it("should treat blank values as empty", async () => {
      await fillAndSubmit("   ", "      ");

      expect(
        await screen.findByText("Your name is required")
      ).toBeInTheDocument();
      expect(screen.getByText("The message is required")).toBeInTheDocument();
    });

    it("should apply the backend length limits", async () => {
      await fillAndSubmit("a", "abc");

      expect(
        await screen.findByText("Your name must be at least 2 characters")
      ).toBeInTheDocument();
      expect(
        screen.getByText("The message must be at least 4 characters")
      ).toBeInTheDocument();
      expect(mockAddSignature).not.toHaveBeenCalled();
    });
  });

  describe("on success", () => {
    it("should post the trimmed values, confirm and go back to the list", async () => {
      mockAddSignature.mockResolvedValueOnce(signature);

      await fillAndSubmit(`  ${signature.auteur} `, signature.message);

      await waitFor(() => {
        expect(mockAddSignature).toHaveBeenCalledWith({
          auteur: signature.auteur,
          message: signature.message,
        });
      });
      expect(toast.success).toHaveBeenCalledWith(
        "Your message has been added to the guestbook."
      );
      expect(navigate).toHaveBeenCalledWith("/guestbook");
    });
  });

  describe("on submit error", () => {
    it("should map 422 violations onto the fields", async () => {
      mockAddSignature.mockRejectedValueOnce(
        makeValidationError422([
          {
            propertyPath: "message",
            message: "The message must be at most 500 characters long.",
          },
        ])
      );

      await fillAndSubmit(signature.auteur, signature.message);

      expect(
        await screen.findByText(
          "The message must be at most 500 characters long."
        )
      ).toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();
    });

    it("should display a toast on a server error", async () => {
      mockAddSignature.mockRejectedValueOnce(
        makeAxiosError(500, "Internal Server Error", {})
      );

      await fillAndSubmit(signature.auteur, signature.message);

      await waitFor(() => expect(toast.error).toHaveBeenCalled());
      expect(navigate).not.toHaveBeenCalled();
    });
  });

  it("should disable the button while the message is being sent", async () => {
    mockAddSignature.mockReturnValueOnce(new Promise(() => {}));

    await fillAndSubmit(signature.auteur, signature.message);

    expect(
      await screen.findByRole("button", { name: /adding/i })
    ).toBeDisabled();
  });
});
