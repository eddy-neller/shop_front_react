import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, within } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawArticles from "@/features/News/__tests__/fixtures/articles.json";
import rawArticle from "@/features/News/__tests__/fixtures/article.json";
import rawPendingArticle from "@/features/News/__tests__/fixtures/article-pending.json";
import type {
  NewsArticle,
  NewsArticleSummary,
} from "@/features/News/types/news";
import ArticleCard from "@/features/News/components/ArticleCard";

const [articleWithImage, articleWithoutAuthor] =
  rawArticles as NewsArticleSummary[];
const article = rawArticle as NewsArticle;
const pendingArticle = rawPendingArticle as NewsArticle;

describe("ArticleCard", () => {
  describe("in the list", () => {
    it("should link the title, the image and the comments to the article", () => {
      const { container } = renderComponentQuery(
        <ArticleCard article={articleWithImage} />
      );
      const heading = screen.getByRole("heading", { level: 2 });
      expect(
        within(heading).getByRole("link", { name: articleWithImage.title })
      ).toHaveAttribute("href", `/news/${articleWithImage.id}`);
      expect(screen.getByRole("link", { name: "2 comments" })).toHaveAttribute(
        "href",
        `/news/${articleWithImage.id}#comments`
      );
      expect(screen.getByRole("link", { name: "marine" })).toHaveAttribute(
        "href",
        `/public-profile/${articleWithImage.member?.userAccountId}`
      );
      expect(container.querySelector("img")).toHaveAttribute(
        "src",
        articleWithImage.imageUrl
      );
    });

    it("should name an author whose username has not arrived yet", () => {
      renderComponentQuery(
        <ArticleCard
          article={{
            ...articleWithImage,
            member: { userAccountId: "author-id", username: null },
          }}
        />
      );
      expect(screen.getByRole("link", { name: "a member" })).toHaveAttribute(
        "href",
        "/public-profile/author-id"
      );
    });

    it("should name a deleted author and leave out a missing image", () => {
      const { container } = renderComponentQuery(
        <ArticleCard article={articleWithoutAuthor} />
      );
      expect(screen.getByText("a former member")).not.toHaveAttribute("href");
      expect(screen.getByText("1 comment")).toBeInTheDocument();
      expect(container.querySelector("img")).toBeNull();
    });
  });

  describe("in detail", () => {
    it("should show the title, image, content and last update", () => {
      renderComponentQuery(<ArticleCard article={article} isDetail />);
      expect(
        screen.getByRole("heading", { level: 1, name: article.title })
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: article.title })
      ).not.toBeInTheDocument();
      expect(screen.getByRole("img", { name: article.title })).toHaveAttribute(
        "src",
        article.imageUrl
      );
      expect(screen.getByText(/The news module is open\./)).toBeInTheDocument();
      expect(screen.getByText(/^Last updated/)).toBeInTheDocument();
      expect(screen.getByText("2 comments")).not.toHaveAttribute("href");
    });

    it("should flag a pending article and hide an unchanged update date", () => {
      renderComponentQuery(<ArticleCard article={pendingArticle} isDetail />);
      expect(screen.getByRole("status")).toHaveTextContent(
        "Awaiting publication"
      );
      expect(screen.queryByText(/^Last updated/)).not.toBeInTheDocument();
    });
  });
});
