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

  it("should merge a custom class onto the page background", () => {
    const { container } = setup("py-8");

    expect(container.firstChild).toHaveClass(
      "bg-gray-50",
      "min-h-screen",
      "py-8"
    );
  });
});
