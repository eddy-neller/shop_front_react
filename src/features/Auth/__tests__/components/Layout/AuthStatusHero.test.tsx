import { render, screen } from "@testing-library/react";
import AuthStatusHero from "@/features/Auth/components/Layout/AuthStatusHero";

describe("AuthStatusHero", () => {
  const setup = (tone: "success" | "error", className?: string) => {
    return render(
      <AuthStatusHero
        tone={tone}
        icon={<svg data-testid="status-icon" />}
        title="Account activated"
        className={className}
      >
        <p>You can now sign in.</p>
      </AuthStatusHero>
    );
  };

  it("should render the title and the children", () => {
    setup("success");

    expect(
      screen.getByRole("heading", { level: 3, name: "Account activated" })
    ).toBeInTheDocument();
    expect(screen.getByText("You can now sign in.")).toBeInTheDocument();
  });

  it("should color the icon badge green on success", () => {
    setup("success");

    expect(screen.getByTestId("status-icon").parentElement).toHaveClass(
      "bg-green-100",
      "text-green-600"
    );
  });

  it("should color the icon badge red on error", () => {
    setup("error");

    expect(screen.getByTestId("status-icon").parentElement).toHaveClass(
      "bg-red-100",
      "text-red-600"
    );
  });

  it("should merge a custom class onto the wrapper", () => {
    const { container } = setup("success", "mb-8");

    expect(container.firstChild).toHaveClass("text-center", "mb-8");
  });
});
