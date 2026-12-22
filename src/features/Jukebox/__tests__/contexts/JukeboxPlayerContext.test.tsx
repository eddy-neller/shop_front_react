import { renderHook } from "@testing-library/react";
import { useJukeboxPlayerContext } from "@/features/Jukebox/contexts/JukeboxPlayerContext";

describe("useJukeboxPlayerContext", () => {
  it("should refuse to run outside the provider", () => {
    // React journalise l'erreur levée au rendu.
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(() => renderHook(() => useJukeboxPlayerContext())).toThrow(
      "useJukeboxPlayerContext must be used within a JukeboxPlayerProvider"
    );

    vi.mocked(console.error).mockRestore();
  });
});
