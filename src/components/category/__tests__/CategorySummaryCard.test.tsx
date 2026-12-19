import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import CategorySummaryCard from "@/components/category/CategorySummaryCard";

describe("CategorySummaryCard", () => {
  const setup = (description?: string) =>
    renderComponentQuery(
      <CategorySummaryCard
        title="Animaux"
        description={description}
        count="3 images"
      />
    );

  it("should show the title, the count and the description", () => {
    setup("Photos of pets and wild animals.");

    expect(screen.getByRole("region", { name: "Animaux" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: ".: Animaux" })
    ).toBeInTheDocument();
    expect(screen.getByText("3 images")).toBeInTheDocument();
    expect(
      screen.getByText(/Photos of pets and wild animals\./)
    ).toBeInTheDocument();
  });

  it("should leave out a missing description", () => {
    setup();

    expect(screen.queryByText("Description")).not.toBeInTheDocument();
  });
});
