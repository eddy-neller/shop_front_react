import "@/lib/utils/tests/mocks/mockAuthHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  useAuthUser,
  useIsAuthenticated,
} from "@/features/Auth/hooks/useAuthSession";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import type { UserType } from "@/lib/utils/tests/userTypes";
import rawArticles from "@/features/News/__tests__/fixtures/articles.json";
import rawArticle from "@/features/News/__tests__/fixtures/article.json";
import rawPendingArticle from "@/features/News/__tests__/fixtures/article-pending.json";
import rawComments from "@/features/News/__tests__/fixtures/comments.json";
import rawComment from "@/features/News/__tests__/fixtures/comment.json";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import userMember from "@/features/User/__tests__/fixtures/user-member.json";
import type {
  NewsArticle,
  NewsArticleSummary,
  NewsComment,
} from "@/features/News/types/news";
import type { CommunityMember } from "@/features/User/types/member";
vi.mock("@/features/News/lib/api/articles", () => ({
  getArticles: vi.fn(),
  getArticle: vi.fn(),
}));
vi.mock("@/features/News/lib/api/comments", () => ({
  getComments: vi.fn(),
  getComment: vi.fn(),
  addComment: vi.fn(),
  editComment: vi.fn(),
  deleteComment: vi.fn(),
}));
vi.mock("@/features/User/lib/api/member", () => ({
  getMyMember: vi.fn(),
}));
import { getArticle, getArticles } from "@/features/News/lib/api/articles";
import {
  addComment,
  getComment,
  getComments,
} from "@/features/News/lib/api/comments";
import { getMyMember } from "@/features/User/lib/api/member";

const articles = rawArticles as NewsArticleSummary[];
const article = rawArticle as NewsArticle;
const pendingArticle = rawPendingArticle as NewsArticle;
const comments = rawComments as NewsComment[];
const comment = rawComment as NewsComment;
const member = rawMember as CommunityMember;

describe("News pages", () => {
  const setup = (path: string, userType?: UserType) => {
    vi.mocked(useAuthUser).mockReturnValue(
      userType ? { id: userMember.id, roles: userMember.roles } : null
    );
    vi.mocked(useIsAuthenticated).mockReturnValue(!!userType);
    return renderPage(path, userType);
  };
  const breadcrumb = () =>
    screen.getByRole("navigation", { name: /breadcrumb/i });

  beforeEach(() => {
    vi.mocked(getArticles).mockResolvedValue({
      items: articles,
      totalItems: 2,
      totalPages: 1,
    });
    vi.mocked(getArticle).mockResolvedValue(article);
    vi.mocked(getComments).mockResolvedValue({
      items: comments,
      totalItems: 2,
      totalPages: 1,
    });
    vi.mocked(getComment).mockResolvedValue(comment);
    vi.mocked(getMyMember).mockResolvedValue(member);
  });

  describe("NewsHomePage", () => {
    it("should show the title, breadcrumb and published articles", async () => {
      setup("/news");
      expect(
        await screen.findByRole("heading", { level: 1, name: "News" })
      ).toBeInTheDocument();
      const list = await screen.findByRole("list", { name: "News articles" });
      expect(within(list).getAllByRole("listitem")).toHaveLength(2);
      await waitFor(() => expect(document.title).toBe("E.N Develop - News"));
      expect(within(breadcrumb()).getByText("News")).toHaveAttribute(
        "aria-current",
        "page"
      );
    });

    it("should go to the last page when the requested one is past the end", async () => {
      vi.mocked(getArticles).mockResolvedValue({
        items: articles,
        totalItems: 13,
        totalPages: 3,
      });
      const { router } = setup("/news?page=9");
      await waitFor(() => expect(router.state.location.search).toBe("?page=3"));
    });

    it("should say when there is no news", async () => {
      vi.mocked(getArticles).mockResolvedValueOnce({
        items: [],
        totalItems: 0,
        totalPages: 1,
      });
      setup("/news");
      expect(await screen.findByText("No news yet.")).toBeInTheDocument();
    });

    it("should show loading errors", async () => {
      vi.mocked(getArticles).mockRejectedValueOnce(new Error("Failed"));
      setup("/news");
      expect(
        await screen.findByText("Error loading the news.")
      ).toBeInTheDocument();
    });
  });

  describe("ArticleDetailPage", () => {
    it("should show the article, its comments and the login invitation", async () => {
      setup(`/news/${article.id}`);
      expect(
        await screen.findByRole("heading", { level: 1, name: article.title })
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(document.title).toBe(`E.N Develop - News - ${article.title}`)
      );
      expect(within(breadcrumb()).getByRole("link", { name: "News" }));
      expect(within(breadcrumb()).getByText(article.title)).toHaveAttribute(
        "aria-current",
        "page"
      );
      const section = screen.getByRole("region", { name: "Comments" });
      expect(
        await within(section).findByText(comments[0].content)
      ).toBeInTheDocument();
      expect(getComments).toHaveBeenCalledWith(
        { article: article.id, page: 1, itemsPerPage: 6 },
        expect.any(AbortSignal)
      );
      expect(screen.getByText(/to add a comment/)).toBeInTheDocument();
    });

    it("should go to the last page of comments and keep the anchor", async () => {
      vi.mocked(getComments).mockResolvedValue({
        items: comments,
        totalItems: 13,
        totalPages: 3,
      });
      const { router } = setup(`/news/${article.id}?page=9#comments`);
      await waitFor(() => expect(router.state.location.search).toBe("?page=3"));
      expect(router.state.location.hash).toBe("#comments");
    });

    it("should offer a member to add a comment", async () => {
      setup(`/news/${article.id}`, "UserMember");
      expect(
        await screen.findByRole("link", { name: "Add a comment" })
      ).toHaveAttribute("href", `/news/${article.id}/add`);
    });

    it("should not offer to comment a pending article", async () => {
      vi.mocked(getArticle).mockResolvedValue(pendingArticle);
      setup(`/news/${pendingArticle.id}`, "UserMember");
      expect(
        await screen.findByText("Awaiting publication")
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: "Add a comment" })
      ).not.toBeInTheDocument();
    });

    it("should show loading errors", async () => {
      vi.mocked(getArticle).mockRejectedValue(
        makeAxiosError(404, "Not Found", {})
      );
      setup(`/news/${article.id}`);
      expect(
        await screen.findByText("Error loading the article.")
      ).toBeInTheDocument();
    });
  });

  describe("CommentAddEditPage", () => {
    it("should add a comment and go back to the article", async () => {
      const user = userEvent.setup();
      vi.mocked(addComment).mockResolvedValueOnce(comment);
      setup(`/news/${article.id}/add`, "UserMember");
      expect(
        await screen.findByRole("heading", { level: 1, name: "Add a comment" })
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(document.title).toBe(
          `E.N Develop - ${article.title} - Add a comment`
        )
      );
      expect(
        within(breadcrumb()).getByRole("link", { name: article.title })
      ).toHaveAttribute("href", `/news/${article.id}`);

      await user.type(screen.getByLabelText("Your comment"), "Nice read!");
      await user.click(screen.getByRole("button", { name: "Preview" }));
      const dialog = await screen.findByRole("dialog");
      expect(within(dialog).getByText("Carpe diem")).toBeInTheDocument();
      await user.keyboard("{Escape}");

      await user.click(screen.getByRole("button", { name: "Add" }));
      await waitFor(() =>
        expect(addComment).toHaveBeenCalledWith({
          articleId: article.id,
          content: "Nice read!",
        })
      );
      expect(
        await screen.findByRole("heading", { level: 1, name: article.title })
      ).toBeInTheDocument();
    });

    it("should still open the form when the profile cannot be read", async () => {
      vi.mocked(getMyMember).mockRejectedValue(new Error("Not found"));
      setup(`/news/${article.id}/add`, "UserMember");
      expect(await screen.findByLabelText("Your comment")).toBeInTheDocument();
    });

    it("should prefill the comment to correct", async () => {
      setup(`/news/${article.id}/edit/${comment.id}`, "UserMember");
      expect(
        await screen.findByRole("heading", {
          level: 1,
          name: "Edit a comment",
        })
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Your comment")).toHaveValue(
        comment.content
      );
      expect(getComment).toHaveBeenCalledWith(
        comment.id,
        expect.any(AbortSignal)
      );
    });

    it("should report a comment the reader may not correct", async () => {
      vi.mocked(getComment).mockRejectedValue(
        makeAxiosError(403, "Forbidden", {})
      );
      // Un autre commentaire : renderPage partage son cache entre les tests.
      setup(`/news/${article.id}/edit/${comments[1].id}`, "UserMember");
      expect(
        await screen.findByText("Error loading the comment.")
      ).toBeInTheDocument();
    });
  });
});
