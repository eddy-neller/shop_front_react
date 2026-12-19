import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategory from "@/features/Jukebox/__tests__/fixtures/category.json";
import type { JukeboxCategory } from "@/features/Jukebox/types/jukebox";
import CategoryCard from "@/features/Jukebox/components/CategoryCard";

const category = rawCategory as JukeboxCategory;

describe("CategoryCard", () => {
  const setup = (override: Partial<JukeboxCategory> = {}) =>
    renderComponentQuery(
      <CategoryCard category={{ ...category, ...override }} />
    );

  it("should show the title, the song count and the description", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 2, name: ".: Jazz" })
    ).toBeInTheDocument();
    expect(screen.getByText("3 songs")).toBeInTheDocument();
    expect(
      screen.getByText(/Standards and improvisations\./)
    ).toBeInTheDocument();
  });

  it("should leave out a missing description", () => {
    setup({ description: undefined, nbSong: 1 });

    expect(screen.getByText("1 song")).toBeInTheDocument();
    expect(screen.queryByText("Description")).not.toBeInTheDocument();
  });
});
