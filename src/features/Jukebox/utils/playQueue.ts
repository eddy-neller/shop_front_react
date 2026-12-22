import type { JukeboxSong } from "@/features/Jukebox/types/jukebox";

// File du lecteur : une copie de la liste lancée, qui survit quand le
// visiteur ouvre une autre catégorie ou une autre page, et l'ordre où la
// jouer.
export interface PlayQueue {
  readonly songs: readonly JukeboxSong[];
  // Rangs dans `songs`, dans l'ordre de la liste ou mélangés.
  readonly order: readonly number[];
  // Place du morceau en cours dans `order`.
  readonly position: number;
  // Intitulé de la catégorie d'où vient la liste.
  readonly source: string;
}

// Répétition : aucune, toute la liste (on repart du début après le dernier
// morceau), ou le morceau en cours.
export type RepeatMode = "off" | "all" | "one";

const REPEAT_CYCLE: Readonly<Record<RepeatMode, RepeatMode>> = {
  off: "all",
  all: "one",
  one: "off",
};

// Mode suivant au clic : aucune, la liste, le morceau, puis aucune.
export const nextRepeatMode = (mode: RepeatMode): RepeatMode =>
  REPEAT_CYCLE[mode];

// L'ordre de la liste : 0, 1, 2…
export const listOrder = (length: number): number[] =>
  Array.from({ length }, (_, index) => index);

// Rang tiré au hasard dans une liste de `length` morceaux.
export const randomIndex = (
  length: number,
  random: () => number = Math.random
): number => Math.floor(random() * length);

// Ordre mélangé (Fisher-Yates) qui garde `first` en tête : le morceau en
// cours ne change pas quand on mélange.
export const shuffledOrder = (
  length: number,
  first: number,
  random: () => number = Math.random
): number[] => {
  const rest = listOrder(length).filter((index) => index !== first);

  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const swapped = rest[i];
    rest[i] = rest[j];
    rest[j] = swapped;
  }

  return [first, ...rest];
};

export const createQueue = (
  songs: readonly JukeboxSong[],
  index: number,
  source: string,
  order: readonly number[]
): PlayQueue => ({
  songs: [...songs],
  order,
  position: Math.max(order.indexOf(index), 0),
  source,
});

// Rang dans `songs` du morceau en cours.
export const currentIndex = (queue: PlayQueue): number =>
  queue.order[queue.position];

export const currentSong = (queue: PlayQueue): JukeboxSong | undefined =>
  queue.songs[currentIndex(queue)];

export const hasNextSong = (queue: PlayQueue): boolean =>
  queue.position < queue.order.length - 1;

export const hasPreviousSong = (queue: PlayQueue): boolean =>
  queue.position > 0;

export const moveTo = (queue: PlayQueue, position: number): PlayQueue => ({
  ...queue,
  position,
});

// Change l'ordre sans changer de morceau : la file reprend là où il se trouve
// dans le nouvel ordre.
export const reorder = (
  queue: PlayQueue,
  order: readonly number[]
): PlayQueue => ({
  ...queue,
  order,
  position: Math.max(order.indexOf(currentIndex(queue)), 0),
});

// Place du morceau suivant dans l'ordre ; après le dernier, le premier si la
// liste se répète, sinon rien. Répéter le morceau n'y change rien : « suivant »
// passe au morceau d'après.
export const nextPosition = (
  queue: PlayQueue,
  repeat: RepeatMode
): number | null => {
  if (hasNextSong(queue)) return queue.position + 1;
  return repeat === "all" ? 0 : null;
};
