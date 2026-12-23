import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { requestPasswordReset } from "@/features/Auth/lib/api/auth";

vi.mock("@/features/Auth/lib/api/auth", () => ({
  requestPasswordReset: vi.fn(),
}));

describe("ForgotPasswordPage", () => {
  const setup = () => {
    renderPage("/forgot-password");
  };

  it("should render the page title in the Helmet", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - Forgot password");
    });
  });

  it("should set the breadcrumb correctly", async () => {
    setup();

    const breadcrumbNav = await screen.findByRole("navigation", {
      name: /breadcrumb/i,
    });
    expect(breadcrumbNav).toBeInTheDocument();

    const breadcrumbList = within(breadcrumbNav).getByRole("list");
    expect(breadcrumbList).toBeInTheDocument();

    expect(within(breadcrumbList).getAllByRole("listitem")).toHaveLength(2);

    const activeItem = await within(breadcrumbList).findByRole("link", {
      name: "Forgot password",
    });
    expect(activeItem).toBeInTheDocument();
    expect(activeItem).toHaveAttribute("aria-current", "page");
  });

  it("should render the main heading and description", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { name: "Forgot your password?" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no worries! we'll send you reset instructions/i)
    ).toBeInTheDocument();
  });

  it("should render the password reset form", async () => {
    setup();

    expect(
      await screen.findByPlaceholderText(/you@example.com/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send reset instructions/i })
    ).toBeInTheDocument();
  });

  it("should render the back to sign in link", async () => {
    setup();

    expect(
      await screen.findByRole("link", { name: /back to sign in/i })
    ).toHaveAttribute("href", "/login");
  });

  it("should render trust indicators", async () => {
    setup();

    expect(await screen.findByText("Secure by default")).toBeInTheDocument();
    expect(screen.getByText("No spam • Cancel anytime")).toBeInTheDocument();
  });

  it("should render the benefits section", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { name: "Why reset your password?" })
    ).toBeInTheDocument();
    expect(screen.getByText("Security first")).toBeInTheDocument();
    expect(screen.getByText("Quick recovery")).toBeInTheDocument();
    expect(screen.getByText("Team access")).toBeInTheDocument();
    expect(screen.getByText("Peace of mind")).toBeInTheDocument();
  });

  it("should render reset success rate information", async () => {
    setup();

    expect(await screen.findByText("Reset success rate")).toBeInTheDocument();
    expect(screen.getByText("99.9%")).toBeInTheDocument();
    expect(
      screen.getByText("Instant delivery • Secure tokens")
    ).toBeInTheDocument();
  });

  // Formulaire → page de succès : l'email voyage dans l'état de navigation.
  it("should show the success page with the email after requesting a reset", async () => {
    const user = userEvent.setup();
    vi.mocked(requestPasswordReset).mockResolvedValueOnce(undefined);
    setup();

    await user.type(
      await screen.findByPlaceholderText(/you@example.com/i),
      "john.doe@example.com"
    );
    await user.click(
      screen.getByRole("button", { name: /send reset instructions/i })
    );

    expect(
      await screen.findByRole("heading", { name: /reset email sent/i })
    ).toBeInTheDocument();
    expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
  });
});
