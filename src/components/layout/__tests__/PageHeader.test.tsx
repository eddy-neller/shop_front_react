import { render, screen } from "@testing-library/react";
import PageHeader from "@/components/layout/PageHeader";

describe("PageHeader", () => {
  const setup = () => {
    return render(<PageHeader title="About us">Who we are</PageHeader>);
  };

  it("should render the title as the page heading", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 1, name: "About us" })
    ).toBeInTheDocument();
  });

  it("should render the children as the tagline", () => {
    setup();

    expect(screen.getByText("Who we are").tagName).toBe("P");
  });
});
