import { screen } from "@testing-library/react";
import UserProfileCard from "@/features/User/components/UserProfileCard";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";
import { User } from "@/features/User/types/user";
import userMock from "@/features/User/__tests__/fixtures/user-admin.json";
import rawMember from "@/features/User/__tests__/fixtures/member.json";
import rawMemberUserbar from "@/features/User/__tests__/fixtures/member-userbar.json";
import type { CommunityMember } from "@/features/User/types/member";

describe("UserProfileCard", () => {
  const user: User = userMock;
  const formattedUser = {
    username: coupeMot(supRepLettre(user.username), 15),
    ville: coupeMot(supRepLettre(user.ville), 15),
    passion: coupeMot(supRepLettre(user.passion), 15),
    travail: coupeMot(supRepLettre(user.travail), 15),
    citation: coupeMot(supRepLettre(user.citation), 15),
    signature: coupeMot(supRepLettre(user.signature), 15),
  };

  const member = rawMember as CommunityMember;
  const memberWithUserbar = rawMemberUserbar as CommunityMember;

  const setup = (withMember?: CommunityMember) => {
    renderComponentQuery(<UserProfileCard user={user} member={withMember} />);
  };

  it("renders the header with username transformation", () => {
    setup();

    expect(screen.getByText(formattedUser.username)).toBeInTheDocument();

    expect(screen.getByText(/venom@en-develop.fr/i)).toBeInTheDocument();
    expect(screen.getByText(/sign-ins/i)).toBeInTheDocument();
  });

  it("should show the community profile", () => {
    setup({ ...member, website: "https://www.en-develop.fr" });

    expect(screen.getByText("City:").parentElement).toHaveTextContent(
      "City: Lyon"
    );
    expect(screen.getByText("Quote:").parentElement).toHaveTextContent(
      "Quote: Carpe diem"
    );
    expect(screen.getByText("Signature:").parentElement).toHaveTextContent(
      "Signature: Anna, from Lyon"
    );
    expect(
      screen.getByRole("link", { name: "https://www.en-develop.fr" })
    ).toHaveAttribute("target", "_blank");
  });

  it("should leave the fields the member never filled blank", () => {
    setup(member);

    expect(screen.getByText("Job:").parentElement).toHaveTextContent(/^Job:$/);
    expect(screen.getByText("Website:")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /https?:/ })
    ).not.toBeInTheDocument();
  });

  it("should hide the community fields without a community profile", () => {
    setup();

    expect(screen.queryByText("City:")).not.toBeInTheDocument();
    expect(screen.queryByText("Quote:")).not.toBeInTheDocument();
  });

  it("should show the userbar under the signature", () => {
    setup(memberWithUserbar);

    expect(
      screen.getByRole("img", { name: /'s userbar$/ })
    ).toBeInTheDocument();
  });

  it("should show no userbar when the member has none", () => {
    setup(member);

    expect(
      screen.queryByRole("img", { name: /'s userbar$/ })
    ).not.toBeInTheDocument();
  });
});
