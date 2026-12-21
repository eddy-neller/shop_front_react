import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeToggle from "@/components/layout/ThemeToggle";

describe("ThemeToggle", () => {
  const setup = () => render(<ThemeToggle />);

  beforeEach(() => {
    localStorage.removeItem("theme");
    document.documentElement.className = "";
  });

  it("should offer the dark mode when the light theme is shown", () => {
    setup();

    expect(
      screen.getByRole("button", { name: /switch to dark mode/i })
    ).toBeInTheDocument();
  });

  it("should offer the light mode when the dark theme was chosen", () => {
    localStorage.setItem("theme", "dark");
    setup();

    expect(
      screen.getByRole("button", { name: /switch to light mode/i })
    ).toBeInTheDocument();
  });

  it("should switch to dark mode and remember the choice", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(
      screen.getByRole("button", { name: /switch to dark mode/i })
    );

    expect(
      screen.getByRole("button", { name: /switch to light mode/i })
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("should switch back to light mode", async () => {
    const user = userEvent.setup();
    localStorage.setItem("theme", "dark");
    setup();

    await user.click(
      screen.getByRole("button", { name: /switch to light mode/i })
    );

    expect(document.documentElement).not.toHaveClass("dark");
    expect(document.documentElement).toHaveClass("light");
    expect(localStorage.getItem("theme")).toBe("light");
  });
});
