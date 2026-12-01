import { render, screen } from "@testing-library/react";
import Spinner, { type SpinnerProps } from "@/components/Spinner";

describe("Spinner", () => {
  const setup = (props: SpinnerProps) => render(<Spinner {...props} />);

  it("should render nothing when loading is false", () => {
    const { container } = setup({ loading: false });
    expect(container).toBeEmptyDOMElement();
  });

  it("should render the container with ARIA attributes when loading is true", () => {
    setup({ loading: true });
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("aria-busy", "true");
  });

  it("should display the default loading message", () => {
    setup({ loading: true });
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should display a custom message", () => {
    setup({ loading: true, message: "Traitement en cours…" });
    expect(screen.getByText("Traitement en cours…")).toBeInTheDocument();
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
  });

  it("should apply an extra className to the container", () => {
    setup({ loading: true, className: "my-custom-class" });
    expect(screen.getByRole("status")).toHaveClass("my-custom-class");
  });

  it("should apply the custom size to the spinner", () => {
    const { container } = setup({ loading: true, size: 32 });
    const spinner = container.querySelector('[role="presentation"]');
    expect(spinner).toHaveStyle({ width: "32px", height: "32px" });
  });

  it("should apply the custom color to the spinner", () => {
    const { container } = setup({ loading: true, color: "rgb(255, 0, 0)" });
    const spinner = container.querySelector('[role="presentation"]');
    expect(spinner).toHaveStyle({ color: "rgb(255, 0, 0)" });
  });

  describe("standard mode (not fullscreen)", () => {
    it("should not render a backdrop even when backdrop is true", () => {
      setup({ loading: true, backdrop: true });
      expect(
        document.body.querySelector("div[aria-hidden='true']")
      ).not.toBeInTheDocument();
    });

    it("should apply the min-h class to the container", () => {
      setup({ loading: true });
      expect(screen.getByRole("status")).toHaveClass("min-h-[40vh]");
    });
  });

  describe("fullscreen mode", () => {
    it("should use a portal to document.body", () => {
      setup({ loading: true, fullscreen: true });
      expect(
        document.body.querySelector('[role="status"]')
      ).toBeInTheDocument();
    });

    it("should apply the fixed inset-0 class to the container", () => {
      setup({ loading: true, fullscreen: true });
      expect(document.body.querySelector('[role="status"]')).toHaveClass(
        "fixed",
        "inset-0"
      );
    });

    it("should display the backdrop by default", () => {
      setup({ loading: true, fullscreen: true });
      expect(
        document.body.querySelector("div[aria-hidden='true']")
      ).toBeInTheDocument();
    });

    it("should hide the backdrop when backdrop is false", () => {
      setup({ loading: true, fullscreen: true, backdrop: false });
      expect(
        document.body.querySelector("div[aria-hidden='true']")
      ).not.toBeInTheDocument();
    });
  });
});
