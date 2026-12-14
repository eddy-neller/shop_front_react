import { screen, waitFor, within } from "@testing-library/react";
import { renderPage } from "@/lib/utils/tests/renderPage";

describe("AboutPage", () => {
  const setup = () => renderPage("/about");

  it("should set the page title", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - About");
    });
  });

  it("should render the page header and the breadcrumb", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 1, name: "About" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("All you need to know about me")
    ).toBeInTheDocument();

    const breadcrumb = screen.getByRole("navigation", { name: /breadcrumb/i });
    expect(within(breadcrumb).getByText("About")).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("should tell the E.N Develop story in three numbered chapters", async () => {
    setup();

    await screen.findByRole("heading", { level: 1, name: "About" });

    expect(
      screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)
    ).toEqual([
      "A Spark of Passion",
      "Unveiling the World of Coding",
      "The Birth of E.N Develop",
    ]);
    expect(screen.getByText("Chapter 1")).toBeInTheDocument();
    expect(screen.getByText("Chapter 3")).toBeInTheDocument();
  });

  it("should split each chapter into paragraphs", async () => {
    setup();

    const chapter = (
      await screen.findByRole("heading", {
        level: 2,
        name: "A Spark of Passion",
      })
    ).closest("li");
    if (!chapter) throw new Error("The first chapter is missing");

    // Libellé « Chapter 1 » + les 4 paragraphes du récit.
    expect(chapter.querySelectorAll("p")).toHaveLength(5);
    expect(within(chapter).getByText(/^When I was 17/).tagName).toBe("P");
  });
});
