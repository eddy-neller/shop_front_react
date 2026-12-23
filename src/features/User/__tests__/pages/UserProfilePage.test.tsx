import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import rawUser from "@/features/User/__tests__/fixtures/user-admin.json";
import { User } from "@/features/User/types/user";
import { useMe } from "@/features/User/hooks/useUser";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import { Mock } from "vitest";
import {
  useMyMember,
  useUpdateMyMemberProfile,
} from "@/features/User/hooks/useMember";
import { partialMock } from "@/lib/utils/tests/partialMock";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import type { CommunityMember } from "@/features/User/types/member";

vi.mock("@/features/User/hooks/useUser", () => ({
  useMe: vi.fn(),
}));
vi.mock("@/features/User/hooks/useMember", () => ({
  useMyMember: vi.fn(),
  useUpdateMyMemberProfile: vi.fn(),
}));

const mockUseMe = useMe as Mock;
const mockUseMyMember = useMyMember as Mock;
const member = rawMember as CommunityMember;

describe("UserProfilePage", () => {
  const user: User = rawUser;

  beforeEach(() => {
    mockUseMe.mockReturnValue({
      data: user,
      isPending: false,
      isError: false,
    });
    mockUseMyMember.mockReturnValue({
      data: member,
      isPending: false,
      isError: false,
    });
    vi.mocked(useUpdateMyMemberProfile).mockReturnValue(
      partialMock<ReturnType<typeof useUpdateMyMemberProfile>>({
        mutate: vi.fn(),
        isPending: false,
      })
    );
  });

  const setup = (path = "/user/profile") => {
    renderPage(path);
  };

  it("should render the page title in the Helmet", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - User Profile");
    });
  });

  it("should set the breadcrumb correctly", async () => {
    setup();

    const breadcrumbNav = await screen.findByRole("navigation", {
      name: /breadcrumb/i,
    });
    expect(breadcrumbNav).toBeInTheDocument();

    const breadcrumbList = within(breadcrumbNav).getByRole("list");
    expect(breadcrumbList).toBeInTheDocument();

    expect(within(breadcrumbList).getAllByRole("listitem")).toHaveLength(3);

    const activeItem = await within(breadcrumbList).findByRole("link", {
      name: "My Profile",
    });
    expect(activeItem).toBeInTheDocument();
    expect(activeItem).toHaveAttribute("aria-current", "page");
  });

  it("should render the loading spinner while user is loading", async () => {
    mockUseMe.mockReturnValue({
      data: null,
      isPending: true,
      isError: false,
    });

    setup();

    await waitFor(() => {
      expectSpinnerWhileLoading();
    });
  });

  it("displays an error message if data fetching fails", async () => {
    mockUseMe.mockReturnValue({
      data: null,
      isPending: false,
      isError: true,
    });

    setup();

    await waitFor(() => {
      expect(
        screen.getByText(/unable to load your profile information/i)
      ).toBeInTheDocument();
    });
  });

  it("renders the private profile card", async () => {
    setup();

    expect(await screen.findByText("venom")).toBeInTheDocument();
    expect(screen.getByText(/venom@en-develop.fr/i)).toBeInTheDocument();
    expect(screen.getByText(/sign-ins/i)).toBeInTheDocument();
  });

  it("should show the community profile", async () => {
    setup();

    expect((await screen.findByText("City:")).parentElement).toHaveTextContent(
      "City: Lyon"
    );
  });

  it("should wait for the community profile", async () => {
    mockUseMyMember.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    });

    setup();

    await waitFor(() => {
      expectSpinnerWhileLoading();
    });
  });

  it("should show the account when the community profile fails", async () => {
    mockUseMyMember.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    });

    setup();

    expect(await screen.findByText(/venom@en-develop.fr/i)).toBeInTheDocument();
    expect(screen.queryByText("City:")).not.toBeInTheDocument();
  });

  describe("edit mode", () => {
    it("should open the form in the card from the edit button", async () => {
      const userEv = userEvent.setup();
      setup();

      await userEv.click(
        await screen.findByRole("button", { name: /edit profile/i })
      );

      expect(await screen.findByLabelText(/^city$/i)).toHaveValue("Lyon");
      expect(screen.getByText(/venom@en-develop.fr/i)).toBeInTheDocument();
    });

    it("should open the edit mode from the URL", async () => {
      setup("/user/profile?edit");

      expect(await screen.findByLabelText(/^city$/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(document.title).toBe("E.N Develop - User Edit Profile");
      });
      const breadcrumbNav = screen.getByRole("navigation", {
        name: /breadcrumb/i,
      });
      expect(within(breadcrumbNav).getAllByRole("listitem")).toHaveLength(4);
      expect(
        within(breadcrumbNav).getByRole("link", { name: "Edit Profile" })
      ).toHaveAttribute("aria-current", "page");
    });

    it("should go back to the card on cancel", async () => {
      const userEv = userEvent.setup();
      setup("/user/profile?edit");

      await userEv.click(
        await screen.findByRole("button", { name: /^cancel$/i })
      );

      expect(await screen.findByText("City:")).toBeInTheDocument();
      expect(screen.queryByLabelText(/^city$/i)).not.toBeInTheDocument();
    });

    it("should redirect the former edit page to the edit mode", async () => {
      setup("/user/edit-profile");

      expect(await screen.findByLabelText(/^city$/i)).toBeInTheDocument();
    });
  });
});
