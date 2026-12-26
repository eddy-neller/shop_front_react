import "@/lib/utils/tests/mocks/mockAuthHelper";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  useAuthUser,
  useIsAuthenticated,
} from "@/features/Auth/hooks/useAuthSession";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import partner from "@/features/Partner/__tests__/fixtures/partner.json";
import partners from "@/features/Partner/__tests__/fixtures/partners.json";
// jsdom n'a pas createImageBitmap : la lecture des dimensions est simulée.
vi.mock("@/lib/utils/image", () => ({
  readImageSize: vi.fn(() => Promise.resolve({ width: 640, height: 480 })),
}));
vi.mock("@/features/Partner/lib/api/partners", () => ({
  getPartners: vi.fn(),
  getPartner: vi.fn(),
  addPartner: vi.fn(),
  incrementPartnerClick: vi.fn(),
  uploadPartnerImage: vi.fn(),
}));
import {
  getPartners,
  getPartner,
  addPartner,
  incrementPartnerClick,
  uploadPartnerImage,
} from "@/features/Partner/lib/api/partners";

describe("Partner pages", () => {
  const setup = (path = "/partner", member = false) => {
    vi.mocked(useAuthUser).mockReturnValue(
      member ? { id: "user-a", roles: ["ROLE_USER"] } : null
    );
    vi.mocked(useIsAuthenticated).mockReturnValue(member);
    return renderPage(path, member ? "UserMember" : undefined);
  };
  beforeEach(() => {
    vi.mocked(getPartners).mockResolvedValue({
      items: partners,
      totalItems: 1,
      totalPages: 1,
    });
    vi.mocked(getPartner).mockResolvedValue(partner);
  });
  it("should show the home title, cards, breadcrumb and login invitation", async () => {
    setup();
    expect(
      await screen.findByRole("heading", { level: 1, name: "Partners" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/sorted by number of visitors brought/)
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("list", { name: "Partner websites" })
    ).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("E.N Develop - Partners"));
    expect(
      within(screen.getByRole("navigation", { name: /breadcrumb/i })).getByText(
        "Partners"
      )
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.queryByRole("link", { name: "Propose a partner" })
    ).not.toBeInTheDocument();
  });
  it("should show the member proposal link", async () => {
    setup("/partner", true);
    expect(
      await screen.findByRole("link", { name: "Propose a partner" })
    ).toHaveAttribute("href", "/partner/add");
  });
  it("should display the detail and count outgoing clicks", async () => {
    vi.mocked(incrementPartnerClick).mockResolvedValue(undefined);
    const user = userEvent.setup();
    setup(`/partner/${partner.id}`);
    expect(
      await screen.findByRole("heading", { level: 1, name: partner.title })
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(document.title).toBe(`E.N Develop - Partners - ${partner.title}`)
    );
    expect(screen.getByText(partner.description)).toBeInTheDocument();
    // L'adresse n'est pas affichée : le bouton y mène.
    expect(screen.queryByText(partner.url)).not.toBeInTheDocument();
    const visit = screen.getByRole("link", { name: "Visit the website" });
    expect(visit).toHaveAttribute("href", partner.url);
    await user.click(visit);
    await waitFor(() =>
      expect(incrementPartnerClick).toHaveBeenCalledWith(partner.id)
    );
  });
  it("should separate the thousands of the click count", async () => {
    vi.mocked(getPartner).mockResolvedValue({ ...partner, nbClic: 8330 });
    setup(`/partner/${partner.id}`);
    expect(await screen.findByText("8,330 clicks")).toBeInTheDocument();
  });
  it("should show pending status without counting a click", async () => {
    vi.mocked(getPartner).mockResolvedValue({ ...partner, published: false });
    const user = userEvent.setup();
    setup(`/partner/${partner.id}`, true);
    expect(await screen.findByText("Awaiting approval")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Visit the website" }));
    expect(incrementPartnerClick).not.toHaveBeenCalled();
  });
  it("should leave out the image block when the partner has no image", async () => {
    setup(`/partner/${partner.id}`);
    await screen.findByRole("heading", { level: 1, name: partner.title });
    expect(screen.queryByText("No image available")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: partner.title })
    ).not.toBeInTheDocument();
  });
  it("should show the partner image when there is one", async () => {
    vi.mocked(getPartner).mockResolvedValue({
      ...partner,
      imageUrl: "/uploads/partners/example.png",
    });
    setup(`/partner/${partner.id}`);
    const image = await screen.findByRole("img", { name: partner.title });
    expect(image).toHaveAttribute("src", "/uploads/partners/example.png");
    // Entière, à la différence de la vignette de la liste.
    expect(image).not.toHaveClass("object-cover");
  });
  it("should show detail errors", async () => {
    vi.mocked(getPartner).mockRejectedValue(
      makeAxiosError(404, "Not Found", {})
    );
    setup(`/partner/${partner.id}`);
    expect(
      await screen.findByText("Error loading the partner.")
    ).toBeInTheDocument();
  });
  it("should hand a submitted proposal over to its detail page", async () => {
    vi.mocked(addPartner).mockResolvedValue({ ...partner, published: false });
    vi.mocked(uploadPartnerImage).mockResolvedValue({
      ...partner,
      published: false,
    });
    vi.mocked(getPartner).mockResolvedValue({ ...partner, published: false });
    const user = userEvent.setup();
    const { router } = setup("/partner/add", true);
    await user.type(
      await screen.findByLabelText("Website name"),
      partner.title
    );
    await user.type(screen.getByLabelText("Website URL"), partner.url);
    await user.type(
      screen.getByLabelText("Description in English (required)"),
      partner.description
    );
    await user.upload(
      screen.getByLabelText("Website image"),
      new File(["png"], "partner.png", { type: "image/png" })
    );
    await user.click(screen.getByRole("button", { name: "Propose a partner" }));
    expect(
      await screen.findByRole("heading", { name: partner.title })
    ).toBeInTheDocument();
    expect(screen.getByText("Awaiting approval")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`/partner/${partner.id}`);
  });
  it("should follow detail parameter changes", async () => {
    const { router } = setup(`/partner/${partner.id}`);
    await screen.findByRole("heading", { name: partner.title });
    vi.mocked(getPartner).mockResolvedValue({
      ...partner,
      id: "another",
      title: "Another partner",
    });
    await act(() => router.navigate("/partner/another"));
    expect(
      await screen.findByRole("heading", { name: "Another partner" })
    ).toBeInTheDocument();
  });
});
