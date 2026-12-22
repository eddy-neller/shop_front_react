import "@/lib/utils/tests/mocks/mockAuthHelper";
import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
vi.mock("@/features/Jukebox/lib/api/jukebox", () => ({
  CATEGORIES_PER_MENU: 100,
  listenSong: vi.fn(),
}));
import { listenSong } from "@/features/Jukebox/lib/api/jukebox";
import JukeboxPlayerBar from "@/features/Jukebox/components/JukeboxPlayerBar";
import { useJukeboxPlayer } from "@/features/Jukebox/hooks/useJukeboxPlayer";

const songs = rawSongs as JukeboxSong[];

// La page détient le lecteur : le banc fait de même, avec un bouton qui lance
// la liste au morceau `start`.
const Bench = ({ start = 0 }: { start?: number }) => {
  const player = useJukeboxPlayer();

  return (
    <>
      <button type="button" onClick={() => player.playAt(songs, start, "Jazz")}>
        Start
      </button>
      <JukeboxPlayerBar player={player} />
    </>
  );
};

describe("JukeboxPlayerBar", () => {
  const play = vi.fn(() => Promise.resolve());
  const pause = vi.fn();

  beforeEach(() => {
    // jsdom ne joue aucun média.
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
    vi.mocked(listenSong).mockResolvedValue(undefined);
  });

  const setup = async (start?: number) => {
    const user = userEvent.setup();
    const view = renderComponentQuery(<Bench start={start} />);
    await user.click(screen.getByRole("button", { name: "Start" }));
    return { ...view, user };
  };

  const bar = () => screen.getByRole("region", { name: "Player" });
  const audio = (container: HTMLElement) => {
    const element = container.querySelector("audio");
    if (!element) throw new Error("No audio element.");
    return element;
  };

  it("should stay hidden until a song is played", () => {
    renderComponentQuery(<Bench />);

    expect(
      screen.queryByRole("region", { name: "Player" })
    ).not.toBeInTheDocument();
  });

  it("should load the song and show it with its list", async () => {
    const { container } = await setup();

    expect(bar()).toHaveTextContent("Blue Lantern - Night Walk");
    expect(bar()).toHaveTextContent("Jazz");
    expect(audio(container)).toHaveAttribute(
      "src",
      expect.stringContaining(songs[0].songUrl)
    );
    expect(audio(container)).toHaveAttribute("autoplay");
    // La durée de l'API, en attendant celle du fichier.
    expect(bar()).toHaveTextContent("3:58");
  });

  it("should count a listen when the song starts from the beginning only", async () => {
    const { container } = await setup();
    const setTime = (value: number) =>
      Object.defineProperty(audio(container), "currentTime", {
        configurable: true,
        value,
      });

    // Une reprise après une pause ne compte pas…
    setTime(42);
    fireEvent.play(audio(container));
    // … un départ du début, si.
    setTime(0);
    fireEvent.play(audio(container));

    await waitFor(() => expect(listenSong).toHaveBeenCalledWith(songs[0].id));
    expect(listenSong).toHaveBeenCalledTimes(1);
  });

  it("should pause and resume the song", async () => {
    const { container, user } = await setup();
    fireEvent.play(audio(container));

    Object.defineProperty(audio(container), "paused", {
      configurable: true,
      value: false,
    });
    await user.click(screen.getByRole("button", { name: "Pause" }));
    expect(pause).toHaveBeenCalled();

    fireEvent.pause(audio(container));
    Object.defineProperty(audio(container), "paused", {
      configurable: true,
      value: true,
    });
    await user.click(screen.getByRole("button", { name: "Play" }));
    expect(play).toHaveBeenCalled();
  });

  it("should go to the next song, then back", async () => {
    const { user } = await setup();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(bar()).toHaveTextContent("Quiet Harbour");

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(bar()).toHaveTextContent("Blue Lantern - Night Walk");
  });

  it("should play the next song when one ends, and stop after the last", async () => {
    const { container } = await setup(1);

    fireEvent.ended(audio(container));
    expect(bar()).toHaveTextContent("Late Train");
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    fireEvent.play(audio(container));
    fireEvent.ended(audio(container));
    expect(bar()).toHaveTextContent("Late Train");
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
  });

  it("should seek in the song", async () => {
    const { container } = await setup();

    fireEvent.change(
      screen.getByRole("slider", { name: "Position in the song" }),
      { target: { value: "65" } }
    );

    expect(audio(container).currentTime).toBe(65);
    expect(bar()).toHaveTextContent("1:05");
  });

  it("should mute and unmute the song", async () => {
    const { container, user } = await setup();

    await user.click(screen.getByRole("button", { name: "Mute" }));
    expect(audio(container).muted).toBe(true);

    await user.click(screen.getByRole("button", { name: "Unmute" }));
    expect(audio(container).muted).toBe(false);
  });

  it("should stop and close", async () => {
    const { user } = await setup();

    await user.click(screen.getByRole("button", { name: "Close the player" }));

    expect(pause).toHaveBeenCalled();
    expect(
      screen.queryByRole("region", { name: "Player" })
    ).not.toBeInTheDocument();
  });
  describe("shuffle", () => {
    // Le tirage truqué ne déborde pas sur les tests suivants.
    afterEach(() => vi.restoreAllMocks());

    const shuffleButton = () =>
      within(bar()).getByRole("button", { name: "Shuffle" });

    it("should play the rest of the list in a random order", async () => {
      // Toujours 0 : la suite de 0 devient 2, puis 1.
      vi.spyOn(Math, "random").mockReturnValue(0);
      const { user } = await setup();

      expect(shuffleButton()).toHaveAttribute("aria-pressed", "false");
      await user.click(shuffleButton());
      expect(shuffleButton()).toHaveAttribute("aria-pressed", "true");
      // Le morceau en cours continue.
      expect(bar()).toHaveTextContent("Blue Lantern - Night Walk");

      await user.click(screen.getByRole("button", { name: "Next" }));
      expect(bar()).toHaveTextContent("Late Train");
      await user.click(screen.getByRole("button", { name: "Next" }));
      expect(bar()).toHaveTextContent("Quiet Harbour");
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

      await user.click(screen.getByRole("button", { name: "Previous" }));
      expect(bar()).toHaveTextContent("Late Train");
    });

    it("should go back to the list order from the current song", async () => {
      vi.spyOn(Math, "random").mockReturnValue(0);
      const { user } = await setup();
      await user.click(shuffleButton());
      await user.click(screen.getByRole("button", { name: "Next" }));
      expect(bar()).toHaveTextContent("Late Train");

      await user.click(shuffleButton());

      expect(shuffleButton()).toHaveAttribute("aria-pressed", "false");
      expect(bar()).toHaveTextContent("Late Train");
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
      await user.click(screen.getByRole("button", { name: "Previous" }));
      expect(bar()).toHaveTextContent("Quiet Harbour");
    });

    it("should shuffle the next list it starts", async () => {
      vi.spyOn(Math, "random").mockReturnValue(0);
      const { user } = await setup(1);
      await user.click(shuffleButton());
      await user.click(
        screen.getByRole("button", { name: "Close the player" })
      );

      await user.click(screen.getByRole("button", { name: "Start" }));

      expect(bar()).toHaveTextContent("Quiet Harbour");
      expect(shuffleButton()).toHaveAttribute("aria-pressed", "true");
      // Le reste de 1, mélangé : 2, puis 0.
      await user.click(screen.getByRole("button", { name: "Next" }));
      expect(bar()).toHaveTextContent("Late Train");
    });
  });

  describe("repeat", () => {
    const repeatButton = () =>
      within(bar()).getByRole("button", { name: /^Repeat/ });

    it("should cycle from off to the whole list, to the song, and back", async () => {
      const { user } = await setup();

      expect(repeatButton()).toHaveAccessibleName("Repeat: off");
      expect(repeatButton()).toHaveAttribute("aria-pressed", "false");

      await user.click(repeatButton());
      expect(repeatButton()).toHaveAccessibleName("Repeat: all songs");
      expect(repeatButton()).toHaveAttribute("aria-pressed", "true");

      await user.click(repeatButton());
      expect(repeatButton()).toHaveAccessibleName("Repeat: this song");

      await user.click(repeatButton());
      expect(repeatButton()).toHaveAccessibleName("Repeat: off");
    });

    it("should go back to the first song after the last one when the list repeats", async () => {
      const { container, user } = await setup(2);
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

      await user.click(repeatButton());

      expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
      fireEvent.ended(audio(container));
      expect(bar()).toHaveTextContent("Blue Lantern - Night Walk");
    });

    it("should play the song again when it ends, and count the new listen", async () => {
      const { container, user } = await setup(1);
      await user.click(repeatButton());
      await user.click(repeatButton());
      fireEvent.play(audio(container));
      await waitFor(() => expect(listenSong).toHaveBeenCalledTimes(1));
      play.mockClear();

      fireEvent.ended(audio(container));

      expect(bar()).toHaveTextContent("Quiet Harbour");
      expect(audio(container).currentTime).toBe(0);
      expect(play).toHaveBeenCalledTimes(1);
      // La relance part du début : elle compte.
      fireEvent.play(audio(container));
      await waitFor(() => expect(listenSong).toHaveBeenCalledTimes(2));
    });

    it("should still move on with next while the song repeats", async () => {
      const { user } = await setup(1);
      await user.click(repeatButton());
      await user.click(repeatButton());

      await user.click(screen.getByRole("button", { name: "Next" }));

      expect(bar()).toHaveTextContent("Late Train");
    });
  });

  describe("media session", () => {
    // jsdom n'a pas de Media Session : une fausse, qui garde ses commandes.
    const handlers = new Map<MediaSessionAction, MediaSessionActionHandler>();
    const session = {
      metadata: null as MediaMetadataInit | null,
      playbackState: "none" as MediaSessionPlaybackState,
      setActionHandler: vi.fn(
        (
          action: MediaSessionAction,
          handler: MediaSessionActionHandler | null
        ) => {
          if (handler) handlers.set(action, handler);
          else handlers.delete(action);
        }
      ),
      setPositionState: vi.fn(),
    };

    const command = (
      action: MediaSessionAction,
      details: Partial<MediaSessionActionDetails> = {}
    ) => {
      const handler = handlers.get(action);
      if (!handler) throw new Error(`No handler for ${action}.`);
      act(() => handler({ action, ...details }));
    };

    beforeEach(() => {
      handlers.clear();
      session.metadata = null;
      session.playbackState = "none";
      Object.defineProperty(navigator, "mediaSession", {
        configurable: true,
        value: session,
      });
      vi.stubGlobal(
        "MediaMetadata",
        class {
          constructor(init: MediaMetadataInit) {
            Object.assign(this, init);
          }
        }
      );
    });

    afterEach(() => {
      Reflect.deleteProperty(navigator, "mediaSession");
      vi.unstubAllGlobals();
    });

    it("should show the song, its list and the jukebox to the system", async () => {
      await setup();

      expect(session.metadata).toEqual({
        title: "Blue Lantern - Night Walk",
        artist: "Jazz",
        album: "Jukebox",
      });
      expect(session.setPositionState).toHaveBeenLastCalledWith({
        duration: 238.837,
        position: 0,
        playbackRate: 1,
      });
    });

    it("should tell the system whether the song plays", async () => {
      const { container } = await setup();

      fireEvent.play(audio(container));
      expect(session.playbackState).toBe("playing");

      fireEvent.pause(audio(container));
      expect(session.playbackState).toBe("paused");
    });

    it("should play, pause and seek from the system keys", async () => {
      const { container } = await setup();

      command("pause");
      expect(pause).toHaveBeenCalled();

      command("play");
      expect(play).toHaveBeenCalled();

      command("seekto", { seekTime: 65 });
      expect(audio(container).currentTime).toBe(65);
      expect(bar()).toHaveTextContent("1:05");

      command("seekbackward");
      expect(audio(container).currentTime).toBe(55);

      command("seekforward", { seekOffset: 30 });
      expect(audio(container).currentTime).toBe(85);
    });

    it("should go to the next and previous songs, and grey next on the last one", async () => {
      await setup(1);

      command("nexttrack");
      expect(bar()).toHaveTextContent("Late Train");
      expect(handlers.has("nexttrack")).toBe(false);

      command("previoustrack");
      expect(bar()).toHaveTextContent("Quiet Harbour");
      expect(handlers.has("nexttrack")).toBe(true);
    });

    it("should close the player on stop and give the session back", async () => {
      await setup();

      command("stop");

      expect(
        screen.queryByRole("region", { name: "Player" })
      ).not.toBeInTheDocument();
      expect(handlers.size).toBe(0);
      expect(session.metadata).toBeNull();
      expect(session.playbackState).toBe("none");
    });
  });
});
