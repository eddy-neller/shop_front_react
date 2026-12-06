import { render, screen } from "@testing-library/react";
import AuthInfoBox from "@/features/Auth/components/Layout/AuthInfoBox";

describe("AuthInfoBox", () => {
  const setup = (className?: string) => {
    return render(
      <AuthInfoBox className={className}>
        <p>99.9% uptime</p>
      </AuthInfoBox>
    );
  };

  it("should render the children inside a muted box", () => {
    setup();

    expect(screen.getByText("99.9% uptime").parentElement).toHaveClass(
      "bg-gray-100",
      "rounded-lg"
    );
  });

  it("should merge a custom class", () => {
    setup("mt-6");

    expect(screen.getByText("99.9% uptime").parentElement).toHaveClass("mt-6");
  });
});
