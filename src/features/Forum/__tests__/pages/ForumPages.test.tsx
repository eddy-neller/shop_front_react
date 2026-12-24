import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  useAuthUser,
  useIsAuthenticated,
} from "@/features/Auth/hooks/useAuthSession";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { answerConfirm } from "@/lib/utils/tests/base-tests";
import type { UserType } from "@/lib/utils/tests/userTypes";
import { makeValidationError422 } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Forum/__tests__/fixtures/categories.json";
import rawTopics from "@/features/Forum/__tests__/fixtures/topics.json";
import rawTopic from "@/features/Forum/__tests__/fixtures/topic.json";
import rawClosedTopic from "@/features/Forum/__tests__/fixtures/topic-closed.json";
import rawPosts from "@/features/Forum/__tests__/fixtures/posts.json";
import rawPost from "@/features/Forum/__tests__/fixtures/post.json";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import userMember from "@/features/User/__tests__/fixtures/user-member.json";
import userModer from "@/features/User/__tests__/fixtures/user-moder.json";
import type {
  ForumCategory,
  ForumPost,
  ForumTopic,
} from "@/features/Forum/types/forum";
import type { CommunityMember } from "@/features/User/types/member";
vi.mock("@/features/Forum/lib/api/forum", () => ({
  getCategories: vi.fn(),
  getTopics: vi.fn(),
  getTopic: vi.fn(),
  getPosts: vi.fn(),
  getPost: vi.fn(),
  addTopic: vi.fn(),
  editTopic: vi.fn(),
  moveTopic: vi.fn(),
  moderateTopics: vi.fn(),
  deleteTopic: vi.fn(),
  incrementTopicView: vi.fn(),
  addPost: vi.fn(),
  editPost: vi.fn(),
  deletePost: vi.fn(),
}));
vi.mock("@/features/User/lib/api/member", () => ({
  getMember: vi.fn(),
  getMyMember: vi.fn(),
}));
import {
  addPost,
  addTopic,
  deletePost,
  deleteTopic,
  editPost,
  editTopic,
  getCategories,
  getPost,
  getPosts,
  getTopic,
  getTopics,
  incrementTopicView,
  moderateTopics,
  moveTopic,
} from "@/features/Forum/lib/api/forum";
import { getMyMember } from "@/features/User/lib/api/member";

const categories = rawCategories as ForumCategory[];
const topics = rawTopics as ForumTopic[];
const topic = rawTopic as ForumTopic;
const closedTopic = rawClosedTopic as ForumTopic;
const posts = rawPosts as ForumPost[];
const post = rawPost as ForumPost;
const me = rawMember as CommunityMember;
const community = categories[0];
const introductions = community.children[0];

describe("Forum pages", () => {
  let rendered: ReturnType<typeof renderPage> | undefined;

  const setup = (path: string, userType?: UserType) => {
    const account =
      userType === "UserModer" ? userModer : userType ? userMember : undefined;
    vi.mocked(useAuthUser).mockReturnValue(
      account ? { id: account.id, roles: account.roles } : null
    );
    vi.mocked(useIsAuthenticated).mockReturnValue(!!account);
    rendered = renderPage(path, userType);
    return rendered;
  };
  const breadcrumb = () =>
    screen.getByRole("navigation", { name: /breadcrumb/i });

  beforeAll(() => {
    // Le Select de Radix s'appuie sur ces API, absentes de jsdom.
    Element.prototype.hasPointerCapture = () => false;
    Element.prototype.releasePointerCapture = () => undefined;
    Element.prototype.scrollIntoView = () => undefined;
  });

  beforeEach(() => {
    vi.mocked(getCategories).mockResolvedValue(categories);
    vi.mocked(getTopics).mockResolvedValue({
      items: topics,
      totalItems: 2,
      totalPages: 1,
    });
    vi.mocked(getTopic).mockResolvedValue(topic);
    vi.mocked(getPosts).mockResolvedValue({
      items: posts,
      totalItems: 3,
      totalPages: 1,
    });
    vi.mocked(getPost).mockResolvedValue(post);
    vi.mocked(incrementTopicView).mockResolvedValue(undefined);
    vi.mocked(getMyMember).mockResolvedValue(me);
  });

  afterEach(() => {
    rendered?.queryClient.clear();
  });

  describe("ForumHomePage", () => {
    it("should show the title, the breadcrumb and the categories", async () => {
      setup("/forum");
      expect(
        await screen.findByRole("heading", { level: 1, name: "Forum" })
      ).toBeInTheDocument();
      const board = await screen.findByRole("list", {
        name: "Category Community",
      });
      expect(
        within(board).getByRole("link", { name: "Introductions" })
      ).toHaveAttribute("href", `/forum/category/${introductions.id}`);
      expect(
        within(board).getByRole("link", { name: "Off topic" })
      ).toBeInTheDocument();
      // Le dernier message mène à sa page, sur son ancre.
      expect(within(board).getByText("in Say hello here")).toBeInTheDocument();
      expect(
        within(board)
          .getAllByRole("link")
          .map((link) => link.getAttribute("href"))
      ).toContain(
        `/forum/topic/${topic.id}?page=last#post-e1000000-0000-4000-8000-000000000003`
      );
      // Une racine sans sous-catégorie est son propre forum.
      const announcements = screen.getByRole("list", {
        name: "Category Announcements",
      });
      expect(
        within(announcements).getByRole("link", { name: "Announcements" })
      ).toHaveAttribute("href", `/forum/category/${categories[1].id}`);
      expect(within(announcements).getByText("No post")).toBeInTheDocument();
      await waitFor(() => expect(document.title).toBe("E.N Develop - Forum"));
      expect(within(breadcrumb()).getByText("Forum")).toHaveAttribute(
        "aria-current",
        "page"
      );
    });

    it("should list the rights of a visitor", async () => {
      setup("/forum");
      const perms = await screen.findByRole("list", {
        name: "Your rights on the forum",
      });
      expect(
        within(perms).getByText("You cannot add a new topic")
      ).toBeInTheDocument();
    });

    it("should list the rights of a moderator", async () => {
      setup("/forum", "UserModer");
      const perms = await screen.findByRole("list", {
        name: "Your rights on the forum",
      });
      expect(
        within(perms).getByText("You can moderate this forum")
      ).toBeInTheDocument();
      expect(
        within(perms).queryByText("You cannot add a new topic")
      ).not.toBeInTheDocument();
    });

    it("should say when the forum is empty", async () => {
      vi.mocked(getCategories).mockResolvedValueOnce([]);
      setup("/forum");
      expect(
        await screen.findByText("The forum has no category yet.")
      ).toBeInTheDocument();
    });

    it("should show the loading error", async () => {
      vi.mocked(getCategories).mockRejectedValueOnce(new Error("Failed"));
      setup("/forum");
      expect(
        await screen.findByText("Error while loading the forum.")
      ).toBeInTheDocument();
    });
  });

  describe("ForumCategoryPage", () => {
    it("should go to the last page of topics when the requested one is past the end", async () => {
      vi.mocked(getTopics).mockResolvedValue({
        items: topics,
        totalItems: 13,
        totalPages: 3,
      });
      const { router } = setup(`/forum/category/${introductions.id}?page=9`);
      await waitFor(() => expect(router.state.location.search).toBe("?page=3"));
    });

    it("should show the category, its breadcrumb and its topics", async () => {
      setup(`/forum/category/${introductions.id}`);
      expect(
        await screen.findByRole("heading", { level: 1, name: "Introductions" })
      ).toBeInTheDocument();
      const list = await screen.findByRole("list", { name: "Topics" });
      expect(
        within(list).getByRole("link", { name: "Say hello here" })
      ).toHaveAttribute("href", `/forum/topic/${topic.id}`);
      expect(within(list).getByText("Pinned")).toBeInTheDocument();
      expect(
        within(list).getByRole("img", { name: "Closed topic" })
      ).toBeInTheDocument();
      expect(within(list).getAllByText("Former member")).not.toHaveLength(0);
      expect(getTopics).toHaveBeenCalledWith(
        { category: introductions.id, page: 1, itemsPerPage: 6 },
        expect.any(AbortSignal)
      );
      expect(
        within(breadcrumb()).getByRole("link", { name: "Forum" })
      ).toHaveAttribute("href", "/forum");
      expect(
        within(breadcrumb()).getByRole("link", { name: "Community" })
      ).toHaveAttribute("href", `/forum/category/${community.id}`);
      expect(within(breadcrumb()).getByText("Introductions")).toHaveAttribute(
        "aria-current",
        "page"
      );
      await waitFor(() =>
        expect(document.title).toBe("E.N Develop - Forum - Introductions")
      );
    });

    it("should list the subcategories of a root category", async () => {
      setup(`/forum/category/${community.id}`);
      const subcategories = await screen.findByRole("list", {
        name: "Subcategories",
      });
      expect(
        within(subcategories).getByRole("link", { name: "Introductions" })
      ).toBeInTheDocument();
    });

    it("should say when the category does not exist", async () => {
      setup("/forum/category/unknown");
      expect(
        await screen.findByText("This category does not exist.")
      ).toBeInTheDocument();
    });

    it("should invite a visitor to sign in", async () => {
      setup(`/forum/category/${introductions.id}`);
      await screen.findByRole("list", { name: "Topics" });
      expect(screen.getByText(/to add a topic/)).toBeInTheDocument();
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: "Edit the topic" })
      ).not.toBeInTheDocument();
    });

    it("should let a member add a topic and edit only their own", async () => {
      setup(`/forum/category/${introductions.id}`, "UserMember");
      await screen.findByRole("list", { name: "Topics" });
      expect(
        screen.getByRole("link", { name: "Add a new topic" })
      ).toHaveAttribute("href", `/forum/category/${introductions.id}/add`);
      const edits = screen.getAllByRole("link", { name: "Edit the topic" });
      expect(edits).toHaveLength(1);
      expect(edits[0]).toHaveAttribute(
        "href",
        `/forum/category/${introductions.id}/edit/${topic.id}`
      );
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Delete the topic" })
      ).not.toBeInTheDocument();
    });

    it("should close the selected topics", async () => {
      const user = userEvent.setup();
      vi.mocked(moderateTopics).mockResolvedValueOnce(undefined);
      setup(`/forum/category/${introductions.id}`, "UserModer");
      await screen.findByRole("list", { name: "Topics" });
      expect(
        screen.getAllByRole("link", { name: "Edit the topic" })
      ).toHaveLength(2);
      await user.click(
        screen.getByRole("checkbox", { name: /say hello here/i })
      );
      await user.click(screen.getByRole("button", { name: /actions/i }));
      await user.click(
        await screen.findByRole("menuitem", { name: "Close the selection" })
      );
      await waitFor(() =>
        expect(moderateTopics).toHaveBeenCalledWith({
          action: "close",
          topics: [topic.id],
        })
      );
      expect(toast.success).toHaveBeenCalledWith("1 topic moderated.");
    });

    it("should move a topic to another category", async () => {
      const user = userEvent.setup();
      vi.mocked(moveTopic).mockResolvedValueOnce(topic);
      setup(`/forum/category/${introductions.id}`, "UserModer");
      await screen.findByRole("list", { name: "Topics" });
      await user.click(
        screen.getAllByRole("button", { name: "Move the topic" })[0]
      );
      const dialog = await screen.findByRole("dialog");
      const confirm = within(dialog).getByRole("button", { name: "Move" });
      expect(confirm).toBeDisabled();
      await user.click(within(dialog).getByRole("combobox"));
      // Sa propre catégorie n'est pas proposée.
      expect(
        screen.queryByRole("option", { name: "Community › Introductions" })
      ).not.toBeInTheDocument();
      await user.click(
        await screen.findByRole("option", { name: "Community › Off topic" })
      );
      await user.click(confirm);
      await waitFor(() =>
        expect(moveTopic).toHaveBeenCalledWith(topic.id, {
          categoryId: community.children[1].id,
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Topic moved.");
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      );
    });

    it("should delete a topic once confirmed", async () => {
      const user = userEvent.setup();
      vi.mocked(deleteTopic).mockResolvedValueOnce(undefined);
      setup(`/forum/category/${introductions.id}`, "UserModer");
      await screen.findByRole("list", { name: "Topics" });
      await user.click(
        screen.getAllByRole("button", { name: "Delete the topic" })[1]
      );
      await answerConfirm(
        user,
        `Delete the topic "${topics[1].title}" and all its replies?`,
        "Delete the topic"
      );
      await waitFor(() =>
        expect(deleteTopic).toHaveBeenCalledWith(topics[1].id)
      );
      expect(toast.success).toHaveBeenCalledWith("Topic deleted.");
    });

    it("should show the loading error of the topics", async () => {
      vi.mocked(getTopics).mockRejectedValueOnce(new Error("Failed"));
      setup(`/forum/category/${introductions.id}`);
      expect(
        await screen.findByText("Error while loading the forum topics.")
      ).toBeInTheDocument();
    });
  });

  describe("ForumTopicPage", () => {
    it("should go to the last page of posts when the requested one is past the end", async () => {
      vi.mocked(getPosts).mockResolvedValue({
        items: posts,
        totalItems: 13,
        totalPages: 3,
      });
      const { router } = setup(`/forum/topic/${topic.id}?page=9`);
      await waitFor(() => expect(router.state.location.search).toBe("?page=3"));
    });

    it("should show the topic, its breadcrumb and its posts", async () => {
      setup(`/forum/topic/${topic.id}`);
      expect(
        await screen.findByRole("heading", { level: 1, name: topic.title })
      ).toBeInTheDocument();
      const list = await screen.findByRole("list", { name: "Posts" });
      expect(within(list).getAllByRole("article")).toHaveLength(3);
      expect(
        within(list).getByText("Welcome everyone, introduce yourself.")
      ).toBeInTheDocument();
      expect(within(list).getByText("Carpe diem")).toBeInTheDocument();
      expect(within(list).getByText("Anna from the team")).toBeInTheDocument();
      expect(
        within(list).getByRole("img", { name: "Userbar of bruno" })
      ).toBeInTheDocument();
      expect(within(list).getByText("Former member")).toBeInTheDocument();
      expect(within(list).getByText(/^Updated/)).toBeInTheDocument();
      await waitFor(() =>
        expect(
          within(breadcrumb()).getByRole("link", { name: "Introductions" })
        ).toHaveAttribute("href", `/forum/category/${introductions.id}`)
      );
      expect(within(breadcrumb()).getByText(topic.title)).toHaveAttribute(
        "aria-current",
        "page"
      );
      await waitFor(() =>
        expect(document.title).toBe(
          "E.N Develop - Forum topic - Say hello here"
        )
      );
    });

    it("should count one view per opened topic", async () => {
      setup(`/forum/topic/${topic.id}`);
      await screen.findByRole("list", { name: "Posts" });
      await waitFor(() =>
        expect(incrementTopicView).toHaveBeenCalledWith(topic.id)
      );
      expect(incrementTopicView).toHaveBeenCalledTimes(1);
    });

    it("should open the last page from a last post link", async () => {
      vi.mocked(getTopic).mockResolvedValueOnce({ ...topic, nbPost: 7 });
      setup(`/forum/topic/${topic.id}?page=last`);
      await screen.findByRole("list", { name: "Posts" });
      expect(getPosts).toHaveBeenCalledWith(
        { topic: topic.id, page: 2, itemsPerPage: 6 },
        expect.any(AbortSignal)
      );
    });

    it("should invite a visitor to sign in to reply", async () => {
      setup(`/forum/topic/${topic.id}`);
      await screen.findByRole("list", { name: "Posts" });
      expect(screen.getByText(/to add a reply/)).toBeInTheDocument();
    });

    it("should let a member reply and edit their topic", async () => {
      setup(`/forum/topic/${topic.id}`, "UserMember");
      await screen.findByRole("list", { name: "Posts" });
      expect(
        screen.getByRole("link", { name: "Add a new reply" })
      ).toHaveAttribute("href", `/forum/topic/${topic.id}/add`);
      const edits = screen.getAllByRole("link", { name: "Edit the post" });
      // Le message initial se corrige avec son sujet.
      expect(edits).toHaveLength(1);
      expect(edits[0]).toHaveAttribute(
        "href",
        `/forum/category/${introductions.id}/edit/${topic.id}`
      );
      expect(
        screen.queryByRole("button", { name: "Delete the post" })
      ).not.toBeInTheDocument();
    });

    it("should let a moderator delete the replies but not the initial post", async () => {
      const user = userEvent.setup();
      vi.mocked(deletePost).mockResolvedValueOnce(undefined);
      setup(`/forum/topic/${topic.id}`, "UserModer");
      await screen.findByRole("list", { name: "Posts" });
      const deletes = screen.getAllByRole("button", {
        name: "Delete the post",
      });
      expect(deletes).toHaveLength(2);
      expect(
        screen.getAllByRole("link", { name: "Edit the post" })[1]
      ).toHaveAttribute("href", `/forum/topic/${topic.id}/edit/${post.id}`);
      await user.click(deletes[0]);
      await answerConfirm(user, "Delete this post?", "Delete the post");
      await waitFor(() => expect(deletePost).toHaveBeenCalledWith(post.id));
      expect(toast.success).toHaveBeenCalledWith("Post deleted.");
    });

    it("should keep the page of a reply in its edit link", async () => {
      vi.mocked(getTopic).mockResolvedValueOnce({ ...topic, nbPost: 7 });
      vi.mocked(getPosts).mockResolvedValue({
        items: posts,
        totalItems: 9,
        totalPages: 2,
      });
      setup(`/forum/topic/${topic.id}?page=2`, "UserModer");
      await screen.findByRole("list", { name: "Posts" });
      expect(
        screen.getAllByRole("link", { name: "Edit the post" })[1]
      ).toHaveAttribute(
        "href",
        `/forum/topic/${topic.id}/edit/${post.id}?page=2`
      );
    });

    it("should refuse replies on a closed topic", async () => {
      vi.mocked(getTopic).mockResolvedValueOnce(closedTopic);
      setup(`/forum/topic/${closedTopic.id}`, "UserMember");
      expect(
        await screen.findByText(
          "This topic is closed: it no longer accepts replies."
        )
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: "Add a new reply" })
      ).not.toBeInTheDocument();
    });

    it("should show the loading error", async () => {
      vi.mocked(getTopic).mockRejectedValueOnce(new Error("Failed"));
      setup("/forum/topic/unknown");
      expect(
        await screen.findByText("Error while loading the topic.")
      ).toBeInTheDocument();
    });
  });

  describe("TopicAddEditPage", () => {
    it("should validate then add a topic", async () => {
      const user = userEvent.setup();
      vi.mocked(addTopic).mockResolvedValueOnce(topic);
      const { router } = setup(
        `/forum/category/${introductions.id}/add`,
        "UserMember"
      );
      expect(
        await screen.findByRole("heading", { level: 1, name: "Add a topic" })
      ).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Add" }));
      expect(
        await screen.findByText("The title is required.")
      ).toBeInTheDocument();
      expect(screen.getByText("The message is required.")).toBeInTheDocument();

      await user.type(screen.getByLabelText("Title"), "  Say hello here ");
      await user.type(screen.getByLabelText("Message"), "Welcome everyone");
      await user.click(screen.getByRole("button", { name: "Add" }));

      await waitFor(() =>
        expect(addTopic).toHaveBeenCalledWith({
          categoryId: introductions.id,
          title: "Say hello here",
          content: "Welcome everyone",
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Topic added.");
      await waitFor(() =>
        expect(router.state.location.pathname).toBe(`/forum/topic/${topic.id}`)
      );
    });

    it("should map the violations onto the fields", async () => {
      const user = userEvent.setup();
      vi.mocked(addTopic).mockRejectedValueOnce(
        makeValidationError422([
          { propertyPath: "title", message: "Title refused." },
        ])
      );
      setup(`/forum/category/${introductions.id}/add`, "UserMember");
      await user.type(await screen.findByLabelText("Title"), "A title");
      await user.type(screen.getByLabelText("Message"), "A message");
      await user.click(screen.getByRole("button", { name: "Add" }));
      expect(await screen.findByText("Title refused.")).toBeInTheDocument();
    });

    it("should preview the topic with its author", async () => {
      const user = userEvent.setup();
      setup(`/forum/category/${introductions.id}/add`, "UserMember");
      await user.type(await screen.findByLabelText("Title"), "A title");
      await user.type(screen.getByLabelText("Message"), "A message");
      await user.click(screen.getByRole("button", { name: "Preview" }));
      const dialog = await screen.findByRole("dialog", {
        name: "Topic preview",
      });
      expect(within(dialog).getByText("A title")).toBeInTheDocument();
      expect(within(dialog).getByText("A message")).toBeInTheDocument();
      expect(
        await within(dialog).findByRole("link", { name: me.username ?? "" })
      ).toBeInTheDocument();
    });

    it("should edit the title and the initial post", async () => {
      const user = userEvent.setup();
      vi.mocked(editTopic).mockResolvedValueOnce(topic);
      const { router } = setup(
        `/forum/category/${introductions.id}/edit/${topic.id}`,
        "UserMember"
      );
      const title = await screen.findByLabelText("Title");
      expect(title).toHaveValue(topic.title);
      expect(screen.getByLabelText("Message")).toHaveValue(
        topic.initialPost?.content
      );
      await user.clear(title);
      await user.type(title, "Say hello");
      await user.click(screen.getByRole("button", { name: "Update" }));
      await waitFor(() =>
        expect(editTopic).toHaveBeenCalledWith(topic.id, {
          title: "Say hello",
          content: topic.initialPost?.content,
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Topic updated.");
      await waitFor(() =>
        expect(router.state.location.pathname).toBe(`/forum/topic/${topic.id}`)
      );
    });
  });

  describe("PostAddEditPage", () => {
    it("should add a reply and open the last page", async () => {
      const user = userEvent.setup();
      vi.mocked(addPost).mockResolvedValueOnce(post);
      const { router } = setup(`/forum/topic/${topic.id}/add`, "UserMember");
      expect(
        await screen.findByRole("heading", { level: 1, name: "Add a post" })
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(
          within(breadcrumb()).getByRole("link", { name: topic.title })
        ).toHaveAttribute("href", `/forum/topic/${topic.id}`)
      );
      await user.type(screen.getByLabelText("Message"), "Hi, I am Bruno.");
      await user.click(screen.getByRole("button", { name: "Add" }));
      await waitFor(() =>
        expect(addPost).toHaveBeenCalledWith({
          topicId: topic.id,
          content: "Hi, I am Bruno.",
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Post added.");
      await waitFor(() =>
        expect(router.state.location).toMatchObject({
          pathname: `/forum/topic/${topic.id}`,
          search: "?page=last",
          hash: `#post-${post.id}`,
        })
      );
    });

    it("should edit a post and go back to it on its page", async () => {
      const user = userEvent.setup();
      vi.mocked(editPost).mockResolvedValueOnce(post);
      vi.mocked(getPosts).mockResolvedValue({
        items: posts,
        totalItems: 9,
        totalPages: 2,
      });
      const { router } = setup(
        `/forum/topic/${topic.id}/edit/${post.id}?page=2`,
        "UserModer"
      );
      const content = await screen.findByLabelText("Message");
      await waitFor(() => expect(content).toHaveValue(post.content));
      await user.type(content, " Bye.");
      await user.click(screen.getByRole("button", { name: "Update" }));
      await waitFor(() =>
        expect(editPost).toHaveBeenCalledWith(post.id, {
          content: "Hi, I am Bruno. Bye.",
        })
      );
      expect(toast.success).toHaveBeenCalledWith("Post updated.");
      await waitFor(() =>
        expect(router.state.location).toMatchObject({
          pathname: `/forum/topic/${topic.id}`,
          search: "?page=2",
          hash: `#post-${post.id}`,
        })
      );
    });

    it("should refuse a reply on a closed topic", async () => {
      vi.mocked(getTopic).mockResolvedValueOnce(closedTopic);
      setup(`/forum/topic/${closedTopic.id}/add`, "UserMember");
      expect(
        await screen.findByText(
          "This topic is closed: it no longer accepts replies."
        )
      ).toBeInTheDocument();
      expect(screen.queryByLabelText("Message")).not.toBeInTheDocument();
    });
  });
});
