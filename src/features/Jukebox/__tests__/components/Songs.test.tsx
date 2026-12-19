import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import Songs from "@/features/Jukebox/components/Songs";

const songs = rawSongs as JukeboxSong[];

describe("Songs", () => {
  const onPageChange = vi.fn();
  const onListen = vi.fn();
  const setup = ({
    items = songs,
    page = 1,
    totalPages = 1,
  }: {
    items?: JukeboxSong[];
    page?: number;
    totalPages?: number;
  } = {}) =>
    renderComponentQuery(
      <Songs
        songs={items}
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        onListen={onListen}
      />
    );

  it("should list the songs, without pagination on a single page", () => {
    setup();

    const region = screen.getByRole("region", { name: "Jukebox songs" });
    expect(within(region).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("should say when the category has no song", () => {
    setup({ items: [] });

    expect(screen.getByText("No songs in this category.")).toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("should paginate above and below the songs", async () => {
    const user = userEvent.setup();
    setup({ page: 1, totalPages: 2 });

    const pagers = screen.getAllByRole("navigation");
    expect(pagers).toHaveLength(2);
    await user.click(within(pagers[1]).getByRole("link", { name: "Page 2" }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("should report the song played", () => {
    setup();

    fireEvent.play(screen.getByTitle(songs[1].title));

    expect(onListen).toHaveBeenCalledWith(songs[1].id);
  });
});
