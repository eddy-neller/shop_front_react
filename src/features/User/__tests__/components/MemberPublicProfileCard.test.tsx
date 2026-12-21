import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawMember from "@/features/User/__tests__/fixtures/member-userbar.json";
import rawAnonymous from "@/features/User/__tests__/fixtures/member-anonymous.json";
import type { CommunityMember } from "@/features/User/types/member";
import MemberPublicProfileCard from "@/features/User/components/MemberPublicProfileCard";

const member = rawMember as CommunityMember;
const anonymous = rawAnonymous as CommunityMember;

describe("MemberPublicProfileCard", () => {
  const setup = (shown: CommunityMember = member) => {
    renderComponentQuery(<MemberPublicProfileCard member={shown} />);
  };

  it("should show the username and the initials", () => {
    setup();

    expect(screen.getByText("anna")).toBeInTheDocument();
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("should show the community profile and the userbar", () => {
    setup();

    expect(screen.getByText("City:").parentElement).toHaveTextContent(
      "City: Lyon"
    );
    expect(screen.getByText("Quote:").parentElement).toHaveTextContent(
      "Quote: Carpe diem"
    );
    expect(
      screen.getByRole("img", { name: "anna's userbar" })
    ).toBeInTheDocument();
  });

  it("should never show private account data", () => {
    setup();

    expect(screen.queryByText(/email/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sign-ins/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/registered on/i)).not.toBeInTheDocument();
  });

  it("should name a member whose username has not arrived yet", () => {
    setup(anonymous);

    expect(screen.getByText("Member")).toBeInTheDocument();
  });
});
