import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { setSearchParams } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentAbility } from "@/lib/utils/tests/renderComponent";
import { answerConfirm } from "@/lib/utils/tests/base-tests";
import type { UserType } from "@/lib/utils/tests/userTypes";
import rawComments from "@/features/News/__tests__/fixtures/comments.json";
import type { NewsComment } from "@/features/News/types/news";
vi.mock("@/features/News/lib/api/comments", () => ({
  getComments: vi.fn(),
  deleteComment: vi.fn(),
}));
import { deleteComment, getComments } from "@/features/News/lib/api/comments";
import CommentList from "@/features/News/components/Comment/CommentList";

const comments = rawComments as NewsComment[];
const [ownComment] = comments;

describe("CommentList", () => {
  const setup = (userType?: UserType) =>
    renderComponentAbility(
      <CommentList articleId={ownComment.articleId} />,
      userType
    );

  beforeEach(() => {
    setSearchParams("");
    vi.mocked(getComments).mockResolvedValue({
      items: comments,
      totalItems: 2,
      totalPages: 1,
    });
  });

  it("should list the comments with their column headers", async () => {
    setup();
    const list = await screen.findByRole("list", { name: "Comments" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Author")).toBeInTheDocument();
  });

  it("should read the page from the URL", async () => {
    vi.mocked(getComments).mockResolvedValue({
      items: comments,
      totalItems: 14,
      totalPages: 3,
    });
    setSearchParams("page=3");
    setup();
    await screen.findByRole("list", { name: "Comments" });
    expect(getComments).toHaveBeenCalledWith(
      { article: ownComment.articleId, page: 3, itemsPerPage: 6 },
      expect.any(AbortSignal)
    );
  });

  it("should offer no action to a visitor", async () => {
    setup();
    await screen.findByRole("list", { name: "Comments" });
    expect(
      screen.queryByRole("link", { name: "Edit the comment" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Delete the comment" })
    ).not.toBeInTheDocument();
  });

  it("should let a member act on their own comment only", async () => {
    setup("UserMember");
    await screen.findByRole("list", { name: "Comments" });
    const editLinks = screen.getAllByRole("link", { name: "Edit the comment" });
    expect(editLinks).toHaveLength(1);
    expect(editLinks[0]).toHaveAttribute(
      "href",
      `/news/${ownComment.articleId}/edit/${ownComment.id}`
    );
    expect(
      screen.getAllByRole("button", { name: "Delete the comment" })
    ).toHaveLength(1);
  });

  it("should let a moderator act on every comment", async () => {
    setup("UserModer");
    await screen.findByRole("list", { name: "Comments" });
    expect(
      screen.getAllByRole("link", { name: "Edit the comment" })
    ).toHaveLength(2);
    expect(
      screen.getAllByRole("button", { name: "Delete the comment" })
    ).toHaveLength(2);
  });

  it("should delete a comment once confirmed", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteComment).mockResolvedValueOnce(undefined);
    setup("UserMember");
    await user.click(
      await screen.findByRole("button", { name: "Delete the comment" })
    );
    await answerConfirm(
      user,
      "Are you sure you want to delete this comment?",
      "Delete the comment"
    );
    await waitFor(() =>
      expect(deleteComment).toHaveBeenCalledWith(ownComment.id)
    );
    expect(toast.success).toHaveBeenCalledWith("Comment deleted successfully!");
  });

  it("should keep the comment when the deletion is not confirmed", async () => {
    const user = userEvent.setup();
    setup("UserMember");
    await user.click(
      await screen.findByRole("button", { name: "Delete the comment" })
    );
    await answerConfirm(
      user,
      "Are you sure you want to delete this comment?",
      "Cancel"
    );
    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    );
    expect(deleteComment).not.toHaveBeenCalled();
  });

  it("should report a failed deletion", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteComment).mockRejectedValueOnce(new Error("Forbidden"));
    setup("UserMember");
    await user.click(
      await screen.findByRole("button", { name: "Delete the comment" })
    );
    await answerConfirm(
      user,
      "Are you sure you want to delete this comment?",
      "Delete the comment"
    );
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "An error occurred while deleting the comment."
      )
    );
  });

  it("should say when there is no comment", async () => {
    vi.mocked(getComments).mockResolvedValueOnce({
      items: [],
      totalItems: 0,
      totalPages: 1,
    });
    setup();
    expect(await screen.findByText("No comments yet.")).toBeInTheDocument();
  });

  it("should show loading errors", async () => {
    vi.mocked(getComments).mockRejectedValueOnce(new Error("Failed"));
    setup();
    expect(
      await screen.findByText("Error loading the comments.")
    ).toBeInTheDocument();
  });
});
