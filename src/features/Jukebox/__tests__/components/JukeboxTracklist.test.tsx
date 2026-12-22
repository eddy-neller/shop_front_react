import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import JukeboxTracklist from "@/features/Jukebox/components/JukeboxTracklist";

const songs = rawSongs as JukeboxSong[];

describe("JukeboxTracklist", () => {
  const setup = (
    props: Partial<Parameters<typeof JukeboxTracklist>[0]> = {}
  ) => {
    const onPlaySong = vi.fn();
    const onPageChange = vi.fn();
    const view = renderComponentQuery(
      <JukeboxTracklist
        songs={songs}
        title="Jazz"
        page={1}
        totalPages={1}
        onPageChange={onPageChange}
        playing={false}
        onPlaySong={onPlaySong}
        {...props}
      />
    );
    return { ...view, onPlaySong, onPageChange };
  };

  const list = () => screen.getByRole("list", { name: "Songs of Jazz" });

  it("should list the songs with their rank, listens and duration", () => {
    setup();

    const rows = within(list()).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent("1");
    expect(within(rows[0]).getByText("7375 listens")).toBeInTheDocument();
    expect(within(rows[0]).getByText("3:58")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Most played")).toBeInTheDocument();
    expect(within(rows[1]).queryByText("Most played")).not.toBeInTheDocument();
  });

  it("should rank the songs across the whole category", () => {
    setup({ page: 2, totalPages: 2 });

    const rows = within(list()).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent(/^31/);
    expect(screen.queryByText("Most played")).not.toBeInTheDocument();
  });

  it("should play the song of the clicked row", async () => {
    const user = userEvent.setup();
    const { onPlaySong } = setup();

    await user.click(
      screen.getByRole("button", { name: "Play Quiet Harbour" })
    );

    expect(onPlaySong).toHaveBeenCalledWith(1);
  });

  it("should mark the current song and offer to pause it", () => {
    setup({ currentSongId: songs[2].id, playing: true });

    const rows = within(list()).getAllByRole("listitem");
    expect(rows[2]).toHaveAttribute("aria-current", "true");
    expect(rows[0]).not.toHaveAttribute("aria-current");
    expect(
      screen.getByRole("button", { name: "Pause Late Train" })
    ).toBeInTheDocument();
  });

  it("should offer to resume a paused current song", () => {
    setup({ currentSongId: songs[2].id, playing: false });

    expect(
      screen.getByRole("button", { name: "Play Late Train" })
    ).toBeInTheDocument();
  });

  it("should paginate above and below the list", () => {
    setup({ totalPages: 2 });

    expect(
      screen.getAllByRole("navigation", { name: /pagination/i })
    ).toHaveLength(2);
  });

  it("should invite to come back when the category has no songs", () => {
    setup({ songs: [] });

    expect(screen.getByText("No songs here yet.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
