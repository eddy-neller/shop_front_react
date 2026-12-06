import { render, screen } from "@testing-library/react";
import AuthHero from "@/features/Auth/components/Layout/AuthHero";

describe("AuthHero", () => {
  const setup = () => {
    return render(
      <AuthHero
        icon={<svg data-testid="hero-icon" />}
        iconClassName="bg-yellow-500"
        title="Sign in"
      >
        Welcome <strong>back</strong>
      </AuthHero>
    );
  };

  it("should render the title as the page heading", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 1, name: "Sign in" })
    ).toBeInTheDocument();
  });

  it("should render the description with its markup", () => {
    setup();

    expect(screen.getByText("back").tagName).toBe("STRONG");
    expect(screen.getByText(/welcome/i)).toBeInTheDocument();
  });

  it("should render the icon inside a colored badge", () => {
    setup();

    expect(screen.getByTestId("hero-icon").parentElement).toHaveClass(
      "bg-yellow-500",
      "text-white"
    );
  });
});
