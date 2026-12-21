import { screen, waitFor, within } from "@testing-library/react";
import { renderPage } from "@/lib/utils/tests/renderPage";
import rawArticles from "@/features/News/__tests__/fixtures/articles.json";
import type { NewsArticleSummary } from "@/features/News/types/news";
vi.mock("@/features/News/lib/api/articles", () => ({
  getArticles: vi.fn(),
}));
import { getArticles } from "@/features/News/lib/api/articles";

const articles = rawArticles as NewsArticleSummary[];

describe("HomePage", () => {
  const setup = () => renderPage("/");

  beforeEach(() => {
    vi.mocked(getArticles).mockResolvedValue({
      items: articles,
      totalItems: 2,
      totalPages: 1,
    });
  });

  it("should set the page title", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop");
    });
  });

  it("should render the presentation hero with a link to the about page", async () => {
    setup();

    const title = await screen.findByRole("heading", {
      level: 1,
      name: "E.N Develop",
    });
    // Le pied de page reprend aussi le sous-titre : on cherche dans le bandeau.
    const heroSection = title.closest("section");
    if (!heroSection) throw new Error("The hero section is missing");
    const hero = within(heroSection);

    expect(
      hero.getByText("Eddy NELLER's training project")
    ).toBeInTheDocument();
    expect(hero.getByText("API Platform").tagName).toBe("MARK");
    expect(hero.getByRole("link", { name: /learn more/i })).toHaveAttribute(
      "href",
      "/about"
    );
  });

  it("should present the latest news with a link to all of them", async () => {
    setup();

    const section = await screen.findByRole("region", { name: "News" });
    const list = await within(section).findByRole("list", {
      name: "Latest news",
    });
    expect(
      within(list)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent)
    ).toEqual(articles.map((article) => article.title));
    expect(
      within(section).getByRole("link", { name: /see all news/i })
    ).toHaveAttribute("href", "/news");
    expect(getArticles).toHaveBeenCalledWith(
      {
        page: 1,
        itemsPerPage: 3,
        order: { createdAt: "desc" },
        published: true,
      },
      expect.any(AbortSignal)
    );
  });

  it("should keep the news presentation when the articles fail to load", async () => {
    vi.mocked(getArticles).mockRejectedValue(new Error("Failed"));
    setup();

    const section = await screen.findByRole("region", { name: "News" });
    await waitFor(() => expect(getArticles).toHaveBeenCalled());
    expect(
      within(section).getByRole("link", { name: /see all news/i })
    ).toBeInTheDocument();
  });

  it("should list no article while there is none", async () => {
    vi.mocked(getArticles).mockResolvedValue({
      items: [],
      totalItems: 0,
      totalPages: 1,
    });
    setup();

    const section = await screen.findByRole("region", { name: "News" });
    await waitFor(() =>
      expect(
        within(section).queryByRole("list", { name: "Latest news" })
      ).not.toBeInTheDocument()
    );
  });
});
