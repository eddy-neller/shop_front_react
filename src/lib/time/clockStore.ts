// Horloge du site, à la minute : les dates relatives (« il y a 2 minutes »)
// avancent toutes ensemble, sur un seul minuteur.
type Listener = () => void;

export const MINUTE_MS = 60_000;

const listeners = new Set<Listener>();
let timer: ReturnType<typeof setTimeout> | undefined;

/** Début de la minute en cours, en millisecondes : stable entre deux tops. */
export const getNow = (): number =>
  Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;

// Recalé à chaque top sur la minute suivante : un minuteur en retard (onglet
// en arrière-plan) ne décale pas les suivants.
const scheduleTick = () => {
  timer = setTimeout(tick, MINUTE_MS - (Date.now() % MINUTE_MS));
};

const tick = () => {
  scheduleTick();
  listeners.forEach((listener) => listener());
};

export const subscribe = (listener: Listener) => {
  if (listeners.size === 0) scheduleTick();
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearTimeout(timer);
  };
};
