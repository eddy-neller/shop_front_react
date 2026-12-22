import { render, screen } from "@testing-library/react";
import CategorySection from "@/components/category/CategorySection";

describe("CategorySection", () => {
  it("should name the region after its h3 title by default", () => {
    render(
      <CategorySection title="Songs" description="The most played first.">
        <p>Content</p>
      </CategorySection>
    );

    expect(screen.getByRole("region", { name: "Songs" })).toContainElement(
      screen.getByText("Content")
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Songs" })
    ).toBeInTheDocument();
    expect(screen.getByText("The most played first.")).toBeInTheDocument();
  });

  it("should render an h2 title and the aside", () => {
    render(
      <CategorySection title="Explore" level={2} aside={<span>Sorted</span>}>
        <p>Content</p>
      </CategorySection>
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Explore" })
    ).toBeInTheDocument();
    expect(screen.getByText("Sorted")).toBeInTheDocument();
  });
});
