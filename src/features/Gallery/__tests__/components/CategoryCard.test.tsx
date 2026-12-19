import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategory from "@/features/Gallery/__tests__/fixtures/category.json";
import type { GalleryCategory } from "@/features/Gallery/types/gallery";
import CategoryCard from "@/features/Gallery/components/CategoryCard";

const category = rawCategory as GalleryCategory;

describe("CategoryCard", () => {
  const setup = (override: Partial<GalleryCategory> = {}) =>
    renderComponentQuery(
      <CategoryCard category={{ ...category, ...override }} />
    );

  it("should show the title, the image count and the description", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 2, name: ".: Animaux" })
    ).toBeInTheDocument();
    expect(screen.getByText("3 images")).toBeInTheDocument();
    expect(
      screen.getByText(/Photos of pets and wild animals\./)
    ).toBeInTheDocument();
  });

  it("should leave out a missing description", () => {
    setup({ description: undefined, nbImage: 1 });

    expect(screen.getByText("1 image")).toBeInTheDocument();
    expect(screen.queryByText("Description")).not.toBeInTheDocument();
  });
});
