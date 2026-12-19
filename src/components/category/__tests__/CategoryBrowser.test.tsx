import { render, screen } from "@testing-library/react";
import CategoryBrowser from "@/components/category/CategoryBrowser";

describe("CategoryBrowser", () => {
  it("should render the menu aside and the content in a section", () => {
    render(
      <CategoryBrowser menu={<nav aria-label="Categories" />}>
        <p>Category content</p>
      </CategoryBrowser>
    );

    expect(
      screen.getByRole("complementary").querySelector("nav")
    ).toHaveAttribute("aria-label", "Categories");
    expect(screen.getByText("Category content").closest("section")).not.toBe(
      null
    );
  });
});
