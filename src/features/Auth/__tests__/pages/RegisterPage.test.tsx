import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { registration } from "@/features/Auth/lib/api/auth";

vi.mock("@/features/Auth/lib/api/auth", () => ({
  registration: vi.fn(),
}));

describe("RegisterPage", () => {
  const setup = () => {
    renderPage("/register");
  };

  it("should render the page title in the Helmet", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - Create account");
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
      name: "Register",
    });
    expect(activeItem).toBeInTheDocument();
    expect(activeItem).toHaveAttribute("aria-current", "page");
  });

  it("should render the main heading and description", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { name: "Create your account" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_content, element) =>
          element?.textContent?.replace(/\s+/g, " ").trim() ===
          "Join E.N Develop today."
      )
    ).toBeInTheDocument();
  });

  it("should render SSO buttons", async () => {
    setup();

    const googleButton = await screen.findByRole("button", {
      name: /continue with google/i,
    });
    expect(googleButton).toHaveAttribute("type", "button");

    const facebookButton = screen.getByRole("button", {
      name: /continue with facebook/i,
    });
    expect(facebookButton).toHaveAttribute("type", "button");

    const appleButton = screen.getByRole("button", {
      name: /continue with apple/i,
    });
    expect(appleButton).toHaveAttribute("type", "button");
  });

  it("should render the separator with 'or' text", async () => {
    setup();

    expect(await screen.findByText("or")).toBeInTheDocument();
  });

  it("should render the register form", async () => {
    setup();

    expect(await screen.findByLabelText(/email address/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/name@example.com/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/choose a username/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/choose a password/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^confirm password$/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/confirm your password/i)
    ).toBeInTheDocument();
  });

  it("should render the sign in link", async () => {
    setup();

    expect(
      await screen.findByRole("link", { name: /sign in/i })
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
      await screen.findByRole("heading", { name: "Why join?" })
    ).toBeInTheDocument();
    expect(screen.getByText("Faster onboarding")).toBeInTheDocument();
    expect(screen.getByText("Built-in best practices")).toBeInTheDocument();
    expect(screen.getByText("Security first")).toBeInTheDocument();
  });

  it("should render uptime information", async () => {
    setup();

    expect(await screen.findByText("Uptime last 30d")).toBeInTheDocument();
    expect(screen.getByText("99.98%")).toBeInTheDocument();
    expect(screen.getByText("SOC2-ready • GDPR-friendly")).toBeInTheDocument();
  });

  // Formulaire → page de succès : l'email voyage dans l'état de navigation.
  it("should show the success page with the email after registering", async () => {
    const user = userEvent.setup();
    vi.mocked(registration).mockResolvedValueOnce(undefined);
    setup();

    await user.type(
      await screen.findByPlaceholderText(/name@example.com/i),
      "john.doe@example.com"
    );
    await user.type(
      screen.getByPlaceholderText(/choose a username/i),
      "johndoe"
    );
    await user.type(
      screen.getByPlaceholderText(/choose a password/i),
      "ValidPass1!"
    );
    await user.type(
      screen.getByPlaceholderText(/confirm your password/i),
      "ValidPass1!"
    );
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      await screen.findByRole("heading", { name: "Account created" })
    ).toBeInTheDocument();
    expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
  });
});
