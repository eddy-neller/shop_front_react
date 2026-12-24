import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { navigate } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import {
  makeValidationError422,
  makeAxiosError,
} from "@/lib/utils/tests/axiosHelper";
import partner from "@/features/Partner/__tests__/fixtures/partner.json";
// jsdom n'a pas createImageBitmap : la lecture des dimensions est simulée.
vi.mock("@/lib/utils/image", () => ({ readImageSize: vi.fn() }));
vi.mock("@/features/Partner/lib/api/partners", () => ({
  addPartner: vi.fn(),
  incrementPartnerClick: vi.fn(),
  uploadPartnerImage: vi.fn(),
}));
import {
  addPartner,
  incrementPartnerClick,
  uploadPartnerImage,
} from "@/features/Partner/lib/api/partners";
import { readImageSize } from "@/lib/utils/image";
import PartnerAddForm from "@/features/Partner/components/PartnerAddForm";

const imageFile = new File(["png"], "partner.png", { type: "image/png" });

describe("PartnerAddForm", () => {
  beforeEach(() => {
    vi.mocked(readImageSize).mockResolvedValue({ width: 640, height: 480 });
  });

  const setup = () =>
    renderComponentQuery(<PartnerAddForm userAccountId="user-a" />);
  const fill = async () => {
    const user = userEvent.setup();
    setup();
    await user.type(
      screen.getByLabelText("Website name"),
      `  ${partner.title} `
    );
    await user.type(screen.getByLabelText("Website URL"), partner.url);
    await user.type(
      screen.getByLabelText("Description in English (required)"),
      partner.description
    );
    await user.upload(screen.getByLabelText("Website image"), imageFile);
    return user;
  };
  it("should show localized validation errors", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));
    expect(
      await screen.findByText("The website name is required")
    ).toBeInTheDocument();
    expect(screen.getByText("The URL is required")).toBeInTheDocument();
    expect(
      screen.getByText("The English description is required")
    ).toBeInTheDocument();
    expect(
      screen.getByText("The website image is required")
    ).toBeInTheDocument();
    expect(addPartner).not.toHaveBeenCalled();
  });
  it("should preview without submitting or opening the website", async () => {
    const user = await fill();
    await user.click(screen.getByRole("button", { name: "Preview" }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { level: 3, name: partner.title })
    ).toBeInTheDocument();
    expect(within(dialog).getByText(partner.description)).toBeInTheDocument();
    expect(within(dialog).getByText(partner.url)).toBeInTheDocument();
    expect(within(dialog).getByText("0 clicks")).toBeInTheDocument();
    expect(
      within(dialog).getByRole("img", { name: partner.title })
    ).toHaveAttribute("src", "mocked-image-url");
    expect(
      within(dialog).getByRole("button", { name: "Visit the website" })
    ).toBeDisabled();
    expect(within(dialog).queryByRole("link")).not.toBeInTheDocument();
    expect(addPartner).not.toHaveBeenCalled();
    expect(incrementPartnerClick).not.toHaveBeenCalled();
  });
  it("should validate the form before opening a preview", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Preview" }));
    expect(
      await screen.findByText("The website name is required")
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("should preserve the form and preview edits after closing", async () => {
    const user = await fill();
    await user.click(screen.getByRole("button", { name: "Preview" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("mocked-image-url");
    expect(screen.getByLabelText("Website URL")).toHaveValue(partner.url);
    await user.clear(screen.getByLabelText("Website name"));
    await user.type(screen.getByLabelText("Website name"), "Updated title");
    await user.click(screen.getByRole("button", { name: "Preview" }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: "Updated title" })
    ).toBeInTheDocument();
    expect(addPartner).not.toHaveBeenCalled();
  });
  it("should preview the French translation in French", async () => {
    const user = await fill();
    await user.type(
      screen.getByLabelText("Description in French (optional)"),
      "Un site partenaire."
    );
    await act(() => i18n.changeLanguage("fr"));
    await user.click(screen.getByRole("button", { name: "Aperçu" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Un site partenaire.")).toBeInTheDocument();
    expect(
      within(dialog).queryByText(partner.description)
    ).not.toBeInTheDocument();
  });
  it("should submit the proposal, then its image, and open the pending detail", async () => {
    vi.mocked(addPartner).mockResolvedValueOnce(partner);
    vi.mocked(uploadPartnerImage).mockResolvedValueOnce(partner);
    const user = await fill();
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));
    await waitFor(() =>
      expect(addPartner).toHaveBeenCalledWith({
        title: partner.title,
        url: partner.url,
        description: { en: partner.description },
        userAccountId: "user-a",
      })
    );
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith(`/partner/${partner.id}`)
    );
    expect(uploadPartnerImage).toHaveBeenCalledWith(partner.id, imageFile);
    expect(toast.success).toHaveBeenCalled();
  });
  it("should send only the image again when its upload failed", async () => {
    vi.mocked(addPartner).mockResolvedValueOnce(partner);
    vi.mocked(uploadPartnerImage)
      .mockRejectedValueOnce(makeAxiosError(500, "Error", {}))
      .mockResolvedValueOnce(partner);
    const user = await fill();
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your proposal is saved, but its image could not be sent."
    );
    expect(navigate).not.toHaveBeenCalled();
    // Le titre est pris : la proposition enregistrée ne se modifie plus.
    expect(screen.getByLabelText("Website name")).toHaveAttribute("readonly");

    const other = new File(["jpg"], "other.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Website image"), other);
    await user.click(screen.getByRole("button", { name: "Send the image" }));

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith(`/partner/${partner.id}`)
    );
    expect(addPartner).toHaveBeenCalledTimes(1);
    expect(uploadPartnerImage).toHaveBeenLastCalledWith(partner.id, other);
  });
  it("should submit the optional French translation", async () => {
    vi.mocked(addPartner).mockResolvedValueOnce(partner);
    const user = await fill();
    await user.type(
      screen.getByLabelText("Description in French (optional)"),
      "Un site partenaire."
    );
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));
    await waitFor(() =>
      expect(addPartner).toHaveBeenCalledWith(
        expect.objectContaining({
          description: { en: partner.description, fr: "Un site partenaire." },
        })
      )
    );
  });
  it("should show nested server violations next to their fields", async () => {
    vi.mocked(addPartner).mockRejectedValueOnce(
      makeValidationError422([
        { propertyPath: "description[en]", message: "English text rejected" },
      ])
    );
    const user = await fill();
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));
    expect(
      await screen.findByText("English text rejected")
    ).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });
  it("should disable submission while pending", async () => {
    vi.mocked(addPartner).mockReturnValueOnce(new Promise(() => {}));
    const user = await fill();
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));
    expect(
      await screen.findByRole("button", { name: /sending/i })
    ).toBeDisabled();
  });
  it("should show a toast on server failure", async () => {
    vi.mocked(addPartner).mockRejectedValueOnce(
      makeAxiosError(500, "Error", {})
    );
    const user = await fill();
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(navigate).not.toHaveBeenCalled();
  });
});
