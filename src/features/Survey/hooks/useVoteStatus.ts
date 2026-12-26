import { useSyncExternalStore } from "react";

type Listener = () => void;

// Un vote compte un an, comme sur en_develop ; la passerelle limite en plus
// les votes par adresse IP.
const VOTE_LIFETIME_MS = 365 * 24 * 60 * 60 * 1000;

const listeners = new Set<Listener>();
// Votes gardés en mémoire quand le stockage les refuse (navigation privée).
const unsavedVotes = new Set<string>();

const voteKey = (questionId: string) => `survey_${questionId}_voted`;

const hasRecentVote = (questionId: string): boolean => {
  if (unsavedVotes.has(questionId)) return true;

  try {
    const timestamp = Number(localStorage.getItem(voteKey(questionId)));
    return timestamp > 0 && Date.now() - timestamp < VOTE_LIFETIME_MS;
  } catch {
    // stockage indisponible : aucun vote retenu
    return false;
  }
};

const storeVote = (questionId: string) => {
  try {
    localStorage.setItem(voteKey(questionId), String(Date.now()));
  } catch {
    // stockage refusé : le vote vaut pour cette visite
    unsavedVotes.add(questionId);
  }
  listeners.forEach((listener) => listener());
};

// L'événement `storage` ne vient que des autres onglets : un vote de celui-ci
// prévient lui-même les lecteurs.
const subscribe = (listener: Listener) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

// Le navigateur retient les sondages votés : le hook suit un vote fait ici ou
// dans un autre onglet.
export const useVoteStatus = (questionId: string) => {
  const hasVoted = useSyncExternalStore(subscribe, () =>
    hasRecentVote(questionId)
  );

  const recordVote = () => storeVote(questionId);

  return { hasVoted, recordVote };
};
