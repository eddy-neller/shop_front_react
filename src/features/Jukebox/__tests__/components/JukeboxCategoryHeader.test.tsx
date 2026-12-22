import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawCategory from "@/features/Jukebox/__tests__/fixtures/category.json";
import rawChild from "@/features/Jukebox/__tests__/fixtures/category-child.json";
import type { JukeboxCategory } from "@/features/Jukebox/types/jukebox";
import JukeboxCategoryHeader from "@/features/Jukebox/components/JukeboxCategoryHeader";

const category = rawCategory as JukeboxCategory;
const child = rawChild as JukeboxCategory;

describe("JukeboxCategoryHeader", () => {
  const setup = (
    props: Partial<Parameters<typeof JukeboxCategoryHeader>[0]> = {}
  ) =>
    renderComponentQuery(
      <JukeboxCategoryHeader
        category={category}
        playing={false}
        shuffle={false}
        onToggleShuffle={vi.fn()}
        {...props}
      />
    );

  it("should show the title, the description and the song count", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 2, name: "Jazz" })
    ).toBeInTheDocument();
    expect(screen.getByText("Playlist")).toBeInTheDocument();
    expect(
      screen.getByText("Standards and improvisations.")
    ).toBeInTheDocument();
    expect(screen.getByText("3 songs")).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Parent categories" })
    ).not.toBeInTheDocument();
  });

  it("should link to the parents and count the whole branch", () => {
    setup({ category: child });

    const trail = screen.getByRole("navigation", { name: "Parent categories" });
    expect(within(trail).getByRole("link", { name: "Rock" })).toHaveAttribute(
      "href",
      `?cat=${child.ancestors[0].id}`
    );
    expect(screen.getByText("1 subcategory")).toBeInTheDocument();
    expect(screen.getByText("5 in all")).toBeInTheDocument();
  });

  it("should not count zero songs in a category that keeps them in its subcategories", () => {
    setup({ category: { ...child, nbSong: 0 } });

    expect(screen.queryByText("0 songs")).not.toBeInTheDocument();
  });

  it("should play the list", async () => {
    const user = userEvent.setup();
    const onPlay = vi.fn();
    setup({ onPlay });

    await user.click(screen.getByRole("button", { name: "Play" }));

    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it("should offer to pause while the list plays", () => {
    setup({ onPlay: vi.fn(), playing: true });

    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
  });

  it("should switch the shuffle on and off", async () => {
    const user = userEvent.setup();
    const onToggleShuffle = vi.fn();
    setup({ onPlay: vi.fn(), shuffle: true, onToggleShuffle });

    const shuffle = screen.getByRole("button", { name: "Shuffle" });
    expect(shuffle).toHaveAttribute("aria-pressed", "true");
    await user.click(shuffle);

    expect(onToggleShuffle).toHaveBeenCalledTimes(1);
  });

  it("should offer no play button without songs", () => {
    setup();

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
