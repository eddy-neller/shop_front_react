import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategories from "@/features/Gallery/__tests__/fixtures/categories.json";
import type { GalleryCategorySummary } from "@/features/Gallery/types/gallery";
import GalleryHeader from "@/features/Gallery/components/GalleryHeader";

const categories = rawCategories as GalleryCategorySummary[];

describe("GalleryHeader", () => {
  it("should show the title and the tagline", () => {
    renderComponentQuery(<GalleryHeader />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Gallery" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Pictures sorted by theme, the most viewed first/)
    ).toBeInTheDocument();
  });

  it("should wait for the categories before showing the figures", () => {
    renderComponentQuery(<GalleryHeader />);

    expect(screen.queryByRole("definition")).not.toBeInTheDocument();
  });

  it("should count the root categories and the images of every branch", () => {
    renderComponentQuery(<GalleryHeader categories={categories} />);

    const [categoryCount, imageCount] = screen.getAllByRole("definition");
    expect(categoryCount).toHaveTextContent("3");
    expect(imageCount).toHaveTextContent("59");
    expect(screen.getByText("categories")).toBeInTheDocument();
    expect(screen.getByText("images")).toBeInTheDocument();
  });
});
