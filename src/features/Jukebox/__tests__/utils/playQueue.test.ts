import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";
import {
  createQueue,
  currentSong,
  hasNextSong,
  hasPreviousSong,
  listOrder,
  moveTo,
  nextPosition,
  nextRepeatMode,
  randomIndex,
  reorder,
  shuffledOrder,
} from "@/features/Jukebox/utils/playQueue";

const songs = rawSongs as JukeboxSong[];

describe("playQueue", () => {
  describe("shuffledOrder", () => {
    it("should keep the first song first and play every song once", () => {
      for (let first = 0; first < 5; first++) {
        const order = shuffledOrder(5, first);

        expect(order[0]).toBe(first);
        expect([...order].sort()).toEqual(listOrder(5));
      }
    });

    it("should draw the rest of the order from the random source", () => {
      // Toujours 0 : chaque rang permute avec le premier du reste.
      expect(shuffledOrder(4, 1, () => 0)).toEqual([1, 2, 3, 0]);
      // Presque 1 : rien ne bouge.
      expect(shuffledOrder(4, 1, () => 0.99)).toEqual([1, 0, 2, 3]);
    });

    it("should handle a list of one song", () => {
      expect(shuffledOrder(1, 0)).toEqual([0]);
    });
  });

  it("should draw a random index within the list", () => {
    expect(randomIndex(3, () => 0)).toBe(0);
    expect(randomIndex(3, () => 0.99)).toBe(2);
  });

  it("should start the queue on the chosen song, wherever it sits in the order", () => {
    const queue = createQueue(songs, 1, "Jazz", [2, 1, 0]);

    expect(queue.position).toBe(1);
    expect(currentSong(queue)).toBe(songs[1]);
    expect(hasPreviousSong(queue)).toBe(true);
    expect(hasNextSong(queue)).toBe(true);
    expect(currentSong(moveTo(queue, 2))).toBe(songs[0]);
    expect(hasNextSong(moveTo(queue, 2))).toBe(false);
  });

  it("should keep the current song when the order changes", () => {
    const queue = createQueue(songs, 2, "Jazz", listOrder(3));

    const shuffled = reorder(queue, [2, 0, 1]);
    expect(shuffled.position).toBe(0);
    expect(currentSong(shuffled)).toBe(songs[2]);

    const back = reorder(shuffled, listOrder(3));
    expect(back.position).toBe(2);
    expect(hasNextSong(back)).toBe(false);
  });

  it("should cycle the repeat modes: off, the list, the song", () => {
    expect(nextRepeatMode("off")).toBe("all");
    expect(nextRepeatMode("all")).toBe("one");
    expect(nextRepeatMode("one")).toBe("off");
  });

  describe("nextPosition", () => {
    const queue = createQueue(songs, 0, "Jazz", [2, 0, 1]);

    it("should follow the order, whatever the repeat mode", () => {
      expect(nextPosition(queue, "off")).toBe(2);
      expect(nextPosition(queue, "all")).toBe(2);
      expect(nextPosition(queue, "one")).toBe(2);
    });

    it("should go back to the first song after the last one when the list repeats", () => {
      const last = moveTo(queue, 2);

      expect(nextPosition(last, "all")).toBe(0);
      expect(nextPosition(last, "off")).toBeNull();
      expect(nextPosition(last, "one")).toBeNull();
    });
  });

  it("should copy the songs it is given", () => {
    const list = [...songs];
    const queue = createQueue(list, 0, "Jazz", listOrder(3));
    list.pop();

    expect(queue.songs).toHaveLength(3);
  });
});
