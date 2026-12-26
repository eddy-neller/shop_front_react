import { act, renderHook } from "@testing-library/react";
import { useVoteStatus } from "@/features/Survey/hooks/useVoteStatus";

describe("useVoteStatus", () => {
  const questionId = "123";
  const voteKey = `survey_${questionId}_voted`;
  const day = 24 * 60 * 60 * 1000;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => vi.restoreAllMocks());

  it("should report no vote when none is stored", () => {
    const { result } = renderHook(() => useVoteStatus(questionId));

    expect(result.current.hasVoted).toBe(false);
  });

  it("should report a vote stored less than a year ago", () => {
    localStorage.setItem(voteKey, String(Date.now() - 364 * day));
    const { result } = renderHook(() => useVoteStatus(questionId));

    expect(result.current.hasVoted).toBe(true);
  });

  it("should ignore a vote older than a year", () => {
    localStorage.setItem(voteKey, String(Date.now() - 366 * day));
    const { result } = renderHook(() => useVoteStatus(questionId));

    expect(result.current.hasVoted).toBe(false);
  });

  it("should ignore an unreadable stored value", () => {
    localStorage.setItem(voteKey, "not-a-date");
    const { result } = renderHook(() => useVoteStatus(questionId));

    expect(result.current.hasVoted).toBe(false);
  });

  it("should store the vote when it is recorded", () => {
    const { result } = renderHook(() => useVoteStatus(questionId));

    act(() => result.current.recordVote());

    expect(result.current.hasVoted).toBe(true);
    expect(Number(localStorage.getItem(voteKey))).toBeGreaterThan(0);
  });

  it("should follow the question it is given", () => {
    const { result, rerender } = renderHook(({ id }) => useVoteStatus(id), {
      initialProps: { id: questionId },
    });
    act(() => result.current.recordVote());

    rerender({ id: "456" });
    expect(result.current.hasVoted).toBe(false);

    rerender({ id: questionId });
    expect(result.current.hasVoted).toBe(true);
  });

  it("should follow a vote made in another tab", () => {
    const { result } = renderHook(() => useVoteStatus(questionId));
    expect(result.current.hasVoted).toBe(false);

    act(() => {
      localStorage.setItem(voteKey, String(Date.now()));
      window.dispatchEvent(new StorageEvent("storage", { key: voteKey }));
    });

    expect(result.current.hasVoted).toBe(true);
  });

  it("should share a recorded vote with the other readers", () => {
    const { result: voter } = renderHook(() => useVoteStatus(questionId));
    const { result: reader } = renderHook(() => useVoteStatus(questionId));

    act(() => voter.current.recordVote());

    expect(reader.current.hasVoted).toBe(true);
  });

  it("should report no vote when the storage cannot be read", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    const { result } = renderHook(() => useVoteStatus(questionId));

    expect(result.current.hasVoted).toBe(false);
  });

  it("should keep the vote for the visit when the storage refuses it", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    // Question à part : le vote gardé en mémoire ne fuit pas dans les autres
    // tests.
    const { result } = renderHook(() => useVoteStatus("unsaved"));

    act(() => result.current.recordVote());

    expect(result.current.hasVoted).toBe(true);
    expect(localStorage.getItem("survey_unsaved_voted")).toBeNull();
  });
});
