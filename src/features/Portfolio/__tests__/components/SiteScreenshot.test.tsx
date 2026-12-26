import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import SiteScreenshot from "@/features/Portfolio/components/SiteScreenshot";

describe("SiteScreenshot", () => {
  it("should show the screenshot served by the backend", () => {
    renderComponentQuery(
      <SiteScreenshot
        imageUrl="/uploads/images/community/site/shot.jpg"
        alt="Concours Outremer"
      />
    );

    expect(
      screen.getByRole("img", { name: "Concours Outremer" })
    ).toHaveAttribute("src", "/uploads/images/community/site/shot.jpg");
  });

  it("should show a placeholder when the site has no screenshot", () => {
    renderComponentQuery(<SiteScreenshot imageUrl={null} alt="No image" />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("No screenshot")).toBeInTheDocument();
  });

  // jsdom ne calcule pas la mise en page : on lit la classe du cadre.
  it("should keep the 4/3 frame of the grid without a screenshot", () => {
    renderComponentQuery(<SiteScreenshot imageUrl={null} alt="" />);

    expect(screen.getByText("No screenshot").parentElement).toHaveClass(
      "aspect-4/3"
    );
  });

  it("should reduce the frame to a band on the site page without a screenshot", () => {
    renderComponentQuery(<SiteScreenshot imageUrl={null} alt="" whole />);

    expect(screen.getByText("No screenshot").parentElement).not.toHaveClass(
      "aspect-4/3"
    );
  });
});
