import { render, screen } from "@testing-library/react";
import PageShell from "@/components/layout/PageShell";

describe("PageShell", () => {
  const setup = (className?: string) => {
    return render(
      <PageShell className={className}>
        <p>Page content</p>
      </PageShell>
    );
  };

  it("should render the children inside a centered container", () => {
    setup();

    const content = screen.getByText("Page content");
    expect(content.parentElement).toHaveClass("container", "mx-auto");
  });

  it("should add vertical spacing around the page by default", () => {
    const { container } = setup();

    expect(container.firstChild).toHaveClass("bg-page", "min-h-screen", "py-8");
  });

  it("should let a custom class override the default spacing", () => {
    const { container } = setup("py-4");

    expect(container.firstChild).toHaveClass("bg-page", "py-4");
    expect(container.firstChild).not.toHaveClass("py-8");
  });
});
