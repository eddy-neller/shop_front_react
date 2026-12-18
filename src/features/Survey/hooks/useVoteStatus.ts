import { useState } from "react";

// Un vote compte un an, comme sur en_develop ; la passerelle limite en plus
// les votes par adresse IP.
const VOTE_LIFETIME_MS = 365 * 24 * 60 * 60 * 1000;

const voteKey = (questionId: string) => `survey_${questionId}_voted`;

const hasRecentVote = (questionId: string): boolean => {
  const timestamp = Number(localStorage.getItem(voteKey(questionId)));

  return timestamp > 0 && Date.now() - timestamp < VOTE_LIFETIME_MS;
};

// Le navigateur retient les sondages votés. Lu à chaque rendu : l'état ne
// garde que le vote de cette visite, pour réafficher le composant.
export const useVoteStatus = (questionId: string) => {
  const [votedId, setVotedId] = useState<string | null>(null);
  const hasVoted = votedId === questionId || hasRecentVote(questionId);

  const recordVote = () => {
    localStorage.setItem(voteKey(questionId), String(Date.now()));
    setVotedId(questionId);
  };

  return { hasVoted, recordVote };
};
