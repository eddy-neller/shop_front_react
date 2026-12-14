import { screen, waitFor } from "@testing-library/react";
import { renderPage } from "@/lib/utils/tests/renderPage";

describe("NotFoundPage", () => {
  const setup = () => renderPage("/does-not-exist");

  it("should set the page title and description", async () => {
    setup();

    await waitFor(() => {
      expect(document.title).toBe("E.N Develop - Page not found");
    });
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      "content",
      "The page you are looking for does not exist or has been moved."
    );
  });

  it("renders the 404 state", async () => {
    setup();

    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(screen.getByText("Page not found")).toBeInTheDocument();
    expect(
      screen.getByText(
        /sorry, the page you are looking for does not exist or has been moved/i
      )
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute(
      "href",
      "/"
    );
    expect(
      screen.getByRole("button", { name: /previous page/i })
    ).toBeInTheDocument();
  });
});
