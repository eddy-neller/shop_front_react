import { render, screen } from "@testing-library/react";
import AuthCard from "@/features/Auth/components/Layout/AuthCard";

describe("AuthCard", () => {
  const setup = (props?: { className?: string; contentClassName?: string }) => {
    return render(
      <AuthCard {...props}>
        <p>Card body</p>
      </AuthCard>
    );
  };

  it("should render the children inside the card content", () => {
    setup();

    expect(screen.getByText("Card body").parentElement).toHaveClass("p-6");
  });

  it("should apply the gradient background to the card", () => {
    const { container } = setup();

    expect(container.firstChild).toHaveClass("border-blue-100");
    expect((container.firstChild as HTMLElement).style.background).toContain(
      "linear-gradient"
    );
  });

  it("should forward the card and content classes", () => {
    const { container } = setup({
      className: "h-full",
      contentClassName: "p-8",
    });

    expect(container.firstChild).toHaveClass("h-full");
    const content = screen.getByText("Card body").parentElement;
    expect(content).toHaveClass("p-8");
    expect(content).not.toHaveClass("p-6");
  });
});
