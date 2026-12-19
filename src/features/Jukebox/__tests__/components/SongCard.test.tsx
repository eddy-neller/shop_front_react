import { fireEvent, screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import { formatFileSize } from "@/lib/utils/helper";
import SongCard from "@/features/Jukebox/components/SongCard";

const songs = rawSongs as JukeboxSong[];

describe("SongCard", () => {
  const onListen = vi.fn();
  const setup = (song: JukeboxSong = songs[0]) =>
    renderComponentQuery(<SongCard song={song} onListen={onListen} />);

  it("should render a player for the song, loaded only on play", () => {
    setup();

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: ".: Blue Lantern - Night Walk",
      })
    ).toBeInTheDocument();
    const player = screen.getByTitle(songs[0].title);
    expect(player).toHaveAttribute("src", songs[0].songUrl);
    expect(player).toHaveAttribute("aria-label", `Song ${songs[0].title}`);
    expect(player).toHaveAttribute("preload", "none");
  });

  it("should show the duration, the weight and the listens", () => {
    setup();

    expect(
      screen.getByText(`03:58 (${formatFileSize(songs[0].weight)})`)
    ).toBeInTheDocument();
    expect(screen.getByText("7375 listens")).toBeInTheDocument();
  });

  it("should count a listen when the song starts from the beginning", () => {
    setup(songs[2]);

    expect(screen.getByText("1 listen")).toBeInTheDocument();
    fireEvent.play(screen.getByTitle(songs[2].title));

    expect(onListen).toHaveBeenCalledWith(songs[2].id);
  });

  it("should not count a resume after a pause", () => {
    setup();
    const player = screen.getByTitle<HTMLAudioElement>(songs[0].title);
    Object.defineProperty(player, "currentTime", { value: 42 });

    fireEvent.play(player);

    expect(onListen).not.toHaveBeenCalled();
  });
});
