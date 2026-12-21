import { render, screen } from "@testing-library/react";
import rawMember from "@/features/User/__tests__/fixtures/member-userbar.json";
import type { CommunityMember } from "@/features/User/types/member";
import UserUserbar from "@/features/User/components/UserUserbar";

const member = rawMember as CommunityMember;

describe("UserUserbar", () => {
  it("should show the userbar with an alternative text", () => {
    render(<UserUserbar userbarUrl={member.userbarUrl} username="anna" />);

    const image = screen.getByRole("img", { name: "anna's userbar" });
    expect(image.getAttribute("src")).toContain(
      "5f1c2a9e0b7d4c3e8a6f1b2d3c4e5f60.png"
    );
  });

  it("should render nothing without a userbar", () => {
    const { container } = render(
      <UserUserbar userbarUrl={null} username="anna" />
    );

    expect(container).toBeEmptyDOMElement();
  });
});
