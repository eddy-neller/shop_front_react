import { act, render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import ScrollToTop from "@/components/layout/ScrollToTop";

describe("ScrollToTop", () => {
  const setup = (path: string) => {
    const router = createMemoryRouter(
      [{ path: "*", element: <ScrollToTop /> }],
      {
        initialEntries: [path],
      }
    );
    render(<RouterProvider router={router} />);
    vi.mocked(window.scrollTo).mockClear();

    return router;
  };

  it("should go back to the top on another path", async () => {
    const router = setup("/news");

    await act(() => router.navigate("/news/1"));

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("should leave the position to the anchor of the new path", async () => {
    const router = setup("/news");

    await act(() => router.navigate("/news/1#comments"));

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("should stay in place when a page change drops the anchor", async () => {
    const router = setup("/news/1#comments");

    await act(() => router.navigate("/news/1?page=2"));

    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
