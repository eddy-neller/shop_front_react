import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import AuthPageLayout from "@/features/Auth/components/Layout/AuthPageLayout";

describe("AuthPageLayout", () => {
  const setup = (props?: { aside?: ReactNode; className?: string }) => {
    return render(
      <AuthPageLayout {...props}>
        <p>Main column</p>
      </AuthPageLayout>
    );
  };

  describe("without aside", () => {
    it("should center the children in a narrow column", () => {
      setup();

      expect(screen.getByText("Main column").parentElement).toHaveClass(
        "max-w-2xl",
        "mx-auto"
      );
    });

    it("should let the parent widen the column", () => {
      setup({ className: "max-w-4xl" });

      const column = screen.getByText("Main column").parentElement;
      expect(column).toHaveClass("max-w-4xl");
      expect(column).not.toHaveClass("max-w-2xl");
    });
  });

  describe("with aside", () => {
    it("should render the children and the aside side by side", () => {
      setup({ aside: <p>Side column</p> });

      expect(screen.getByText("Main column").parentElement).toHaveClass(
        "lg:col-span-2"
      );
      expect(screen.getByText("Side column").parentElement).toHaveClass(
        "lg:col-span-1"
      );
    });
  });
});
