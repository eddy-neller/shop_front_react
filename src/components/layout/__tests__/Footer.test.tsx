import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import Footer from "@/components/layout/Footer";

describe("Footer", () => {
  const setup = () => renderComponentQuery(<Footer />);

  it("should present E.N Develop as Eddy NELLER's training project", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { name: "E.N Develop" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Eddy NELLER's training project")
    ).toBeInTheDocument();
  });

  it("should date the copyright from 2006 to the current year", async () => {
    setup();

    const year = new Date().getFullYear();
    expect(
      await screen.findByText(
        (_, element) =>
          element?.tagName === "P" &&
          element.textContent ===
            `© 2006 - ${year} E.N Develop. All rights reserved.`
      )
    ).toBeInTheDocument();
  });

  it("should link to the shop", async () => {
    setup();

    expect(await screen.findByRole("link", { name: "Shop" })).toHaveAttribute(
      "href",
      "/products"
    );
  });
});
