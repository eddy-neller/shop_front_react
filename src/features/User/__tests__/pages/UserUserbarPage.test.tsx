import "@/lib/utils/tests/mocks/mockAuthHelper";
import { screen, waitFor, within } from "@testing-library/react";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import rawMember from "@/features/User/__tests__/fixtures/member-userbar.json";
import type { CommunityMember } from "@/features/User/types/member";

vi.mock("@/features/User/lib/api/member", () => ({
  getMyMember: vi.fn(),
  updateMyMemberProfile: vi.fn(),
  updateMyMemberUserbar: vi.fn(),
}));

import { getMyMember } from "@/features/User/lib/api/member";

const member = rawMember as CommunityMember;

describe("UserUserbarPage", () => {
  let rendered: ReturnType<typeof renderPage> | undefined;

  const setup = () => {
    rendered = renderPage("/user/userbar", "UserMember");
  };

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue({
      id: member.userAccountId,
      roles: ["ROLE_USER"],
    });
    vi.mocked(getMyMember).mockResolvedValue(member);
  });

  // renderPage garde un QueryClient pour tout le fichier : le profil d'un
  // test ne doit pas servir au suivant.
  afterEach(() => {
    rendered?.queryClient.clear();
  });

  it("should render the page title in the Helmet", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - User Userbar");
    });
  });

  it("should set the breadcrumb correctly", async () => {
    setup();

    const breadcrumbNav = await screen.findByRole("navigation", {
      name: /breadcrumb/i,
    });
    const breadcrumbList = within(breadcrumbNav).getByRole("list");

    expect(within(breadcrumbList).getAllByRole("listitem")).toHaveLength(3);
    const activeItem = await within(breadcrumbList).findByRole("link", {
      name: "Userbar",
    });
    expect(activeItem).toHaveAttribute("aria-current", "page");
  });

  it("should show a spinner while the profile loads", async () => {
    vi.mocked(getMyMember).mockImplementation(() => new Promise(() => {}));
    setup();

    await waitFor(() => {
      expectSpinnerWhileLoading();
    });
  });

  it("should show the explanations, the current userbar and the form", async () => {
    setup();

    expect(
      await screen.findByRole("img", { name: "anna's userbar" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/standard size of 350x19 pixels/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^userbar$/i)).toBeInTheDocument();
  });

  it("should show the error card when the profile cannot be loaded", async () => {
    vi.mocked(getMyMember).mockRejectedValue(new Error("Failed"));
    setup();

    expect(
      await screen.findByRole("button", { name: /try again/i })
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/^userbar$/i)).not.toBeInTheDocument();
  });
});
