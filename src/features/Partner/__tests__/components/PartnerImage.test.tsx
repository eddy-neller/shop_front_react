import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import PartnerImage from "@/features/Partner/components/PartnerImage";

describe("PartnerImage", () => {
  const setup = (whole?: boolean) =>
    renderComponentQuery(
      <PartnerImage imageUrl="/uploads/shot.jpg" alt="Partner" whole={whole} />
    );

  it("should crop the thumbnail to the frame shared by every card", () => {
    setup();

    const image = screen.getByRole("img", { name: "Partner" });
    expect(image).toHaveAttribute("src", "/uploads/shot.jpg");
    expect(image).toHaveClass("object-cover");
    expect(image.parentElement).toHaveClass("aspect-4/3");
  });

  it("should show the whole image when asked to", () => {
    setup(true);

    const image = screen.getByRole("img", { name: "Partner" });
    expect(image).toHaveClass("object-contain");
    expect(image.parentElement).not.toHaveClass("aspect-4/3");
  });

  it("should show a placeholder without an image", () => {
    renderComponentQuery(<PartnerImage imageUrl={null} alt="Partner" />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("No image available")).toBeInTheDocument();
  });
});
