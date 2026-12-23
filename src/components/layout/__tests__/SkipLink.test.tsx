import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";

describe("SkipLink", () => {
  it("should take the keyboard from the first stop to the content", async () => {
    const user = userEvent.setup();
    const { router } = renderPage("/about");
    await screen.findByRole("heading", { level: 1 });

    await user.tab();
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("main")).toHaveFocus();
    expect(router.state.location.hash).toBe("");
  });
});
