import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { navigate } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { makeValidationError422 } from "@/lib/utils/tests/axiosHelper";
import rawComment from "@/features/News/__tests__/fixtures/comment.json";
import type { NewsComment } from "@/features/News/types/news";
vi.mock("@/features/News/lib/api/comments", () => ({
  addComment: vi.fn(),
  editComment: vi.fn(),
}));
import { addComment, editComment } from "@/features/News/lib/api/comments";
import CommentForm from "@/features/News/components/Comment/CommentForm";

const comment = rawComment as NewsComment;
const author = comment.member ?? null;

describe("CommentForm", () => {
  const setup = (existing?: NewsComment) =>
    renderComponentQuery(
      <CommentForm
        articleId={comment.articleId}
        author={author}
        comment={existing}
      />
    );

  describe("validation", () => {
    it("should require a comment before sending or previewing", async () => {
      const user = userEvent.setup();
      setup();
      await user.click(screen.getByRole("button", { name: "Preview" }));
      expect(
        await screen.findByText("Comment is required")
      ).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Add" }));
      expect(addComment).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should refuse a too short comment", async () => {
      const user = userEvent.setup();
      setup();
      await user.type(screen.getByLabelText("Your comment"), "Ok!");
      await user.click(screen.getByRole("button", { name: "Add" }));
      expect(
        await screen.findByText("Comment must be at least 5 characters")
      ).toBeInTheDocument();
    });
  });

  describe("on submit", () => {
    it("should add the comment under its article", async () => {
      const user = userEvent.setup();
      vi.mocked(addComment).mockResolvedValueOnce(comment);
      setup();
      await user.type(screen.getByLabelText("Your comment"), "  Nice read!  ");
      await user.click(screen.getByRole("button", { name: "Add" }));
      await waitFor(() =>
        expect(addComment).toHaveBeenCalledWith({
          articleId: comment.articleId,
          content: "Nice read!",
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Comment added successfully!");
      expect(navigate).toHaveBeenCalledWith(`/news/${comment.articleId}`);
    });

    it("should correct an existing comment", async () => {
      const user = userEvent.setup();
      vi.mocked(editComment).mockResolvedValueOnce(comment);
      setup(comment);
      const field = screen.getByLabelText("Your comment");
      expect(field).toHaveValue(comment.content);
      await user.clear(field);
      await user.type(field, "Corrected text.");
      await user.click(screen.getByRole("button", { name: "Update" }));
      await waitFor(() =>
        expect(editComment).toHaveBeenCalledWith(comment.id, {
          content: "Corrected text.",
        })
      );
      expect(toast.success).toHaveBeenCalledWith(
        "Comment updated successfully!"
      );
      expect(navigate).toHaveBeenCalledWith(`/news/${comment.articleId}`);
    });

    it("should map the API's violations onto the field", async () => {
      const user = userEvent.setup();
      vi.mocked(addComment).mockRejectedValueOnce(
        makeValidationError422([
          { propertyPath: "content", message: "Too short for the API." },
        ])
      );
      setup();
      await user.type(screen.getByLabelText("Your comment"), "Nice read!");
      await user.click(screen.getByRole("button", { name: "Add" }));
      expect(
        await screen.findByText("Too short for the API.")
      ).toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();
    });
  });

  it("should preview the comment with its author without sending it", async () => {
    const user = userEvent.setup();
    setup();
    await user.type(screen.getByLabelText("Your comment"), "Nice read!");
    await user.click(screen.getByRole("button", { name: "Preview" }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: "Preview a comment" })
    ).toBeInTheDocument();
    expect(within(dialog).getByText("Nice read!")).toBeInTheDocument();
    expect(within(dialog).getByText("anna")).toBeInTheDocument();
    expect(within(dialog).getByText("Anna, from Lyon")).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: "Delete the comment" })
    ).not.toBeInTheDocument();
    expect(addComment).not.toHaveBeenCalled();
  });
});
