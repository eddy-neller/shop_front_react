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
vi.mock("@/features/Partner/lib/api/partners", () => ({
  addPartner: vi.fn(),
  incrementPartnerClick: vi.fn(),
}));
import {
  addPartner,
  incrementPartnerClick,
} from "@/features/Partner/lib/api/partners";
import PartnerAddForm from "@/features/Partner/components/PartnerAddForm";

describe("PartnerAddForm", () => {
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
      within(dialog).queryByText("No image available")
    ).not.toBeInTheDocument();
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
  it("should submit JSON with English only and navigate to the pending detail", async () => {
    vi.mocked(addPartner).mockResolvedValueOnce(partner);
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
    expect(toast.success).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(`/partner/${partner.id}`);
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
