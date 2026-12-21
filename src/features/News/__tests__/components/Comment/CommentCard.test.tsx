import "@/lib/utils/tests/mocks/mockRouterHelper";
import { render, screen } from "@testing-library/react";
import rawComments from "@/features/News/__tests__/fixtures/comments.json";
import type { NewsComment } from "@/features/News/types/news";
import CommentCard from "@/features/News/components/Comment/CommentCard";

const [comment, commentFromUnknownAuthor] = rawComments as NewsComment[];

describe("CommentCard", () => {
  it("should show the comment and its author's public profile", () => {
    render(<CommentCard comment={comment} />);
    expect(screen.getByText(comment.content)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "anna" })).toHaveAttribute(
      "href",
      `/public-profile/${comment.member?.userAccountId}`
    );
    expect(screen.getByText("Carpe diem")).toBeInTheDocument();
    expect(screen.getByText("Anna, from Lyon")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Userbar of anna" })
    ).toHaveAttribute("src", "/uploads/images/community/userbars/anna.png");
    expect(screen.getByText(/^Posted/)).toBeInTheDocument();
    expect(screen.getByText(/^Updated/)).toBeInTheDocument();
  });

  it("should name an author whose profile has not arrived yet", () => {
    render(<CommentCard comment={commentFromUnknownAuthor} />);
    expect(screen.getByRole("link", { name: "Member" })).toHaveAttribute(
      "href",
      `/public-profile/${commentFromUnknownAuthor.member?.userAccountId}`
    );
    expect(screen.queryByText(/^Updated/)).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("should render the actions it is given", () => {
    render(
      <CommentCard comment={comment} actions={<button>Do something</button>} />
    );
    expect(
      screen.getByRole("button", { name: "Do something" })
    ).toBeInTheDocument();
  });

  it("should name the author of a deleted account", () => {
    render(<CommentCard comment={{ ...comment, member: null }} />);
    expect(screen.getByText("Former member")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByText("Carpe diem")).not.toBeInTheDocument();
  });
});
