import { render, screen } from "@testing-library/react";
import BenefitItem from "@/features/Auth/components/Layout/BenefitItem";

describe("BenefitItem", () => {
  const setup = () => {
    return render(
      <BenefitItem icon={<svg data-testid="benefit-icon" />} title="Security">
        Your data stays encrypted.
      </BenefitItem>
    );
  };

  it("should render the title and the description", () => {
    setup();

    expect(screen.getByText("Security")).toHaveClass("font-semibold");
    expect(screen.getByText("Your data stays encrypted.")).toHaveClass(
      "text-muted-foreground"
    );
  });

  it("should render the icon before the text", () => {
    const { container } = setup();

    expect(container.firstChild?.firstChild).toBe(
      screen.getByTestId("benefit-icon")
    );
  });
});
