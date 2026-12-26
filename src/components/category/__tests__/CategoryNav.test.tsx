import { act, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import CategoryNav from "@/components/category/CategoryNav";

const items = [
  { id: "a", title: "Animals", count: 3, countLabel: "3 images" },
  { id: "b", title: "Manga", count: 53, countLabel: "53 images" },
];

describe("CategoryNav", () => {
  const scrollIntoView = vi.fn();

  beforeEach(() => {
    // Absent de jsdom.
    Element.prototype.scrollIntoView = scrollIntoView;
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });

  const setup = (path = "/gallery") => {
    const router = createMemoryRouter(
      [
        {
          path: "/gallery",
          element: (
            <CategoryNav
              label="Categories"
              allLabel="All"
              items={items}
              activeId={null}
            />
          ),
        },
      ],
      { initialEntries: [path] }
    );
    render(<RouterProvider router={router} />);

    return router;
  };

  it("should stay in place when the page opens on a category", () => {
    setup("/gallery?cat=a");

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("should come back on screen when another category opens", async () => {
    const router = setup();

    await act(() => router.navigate("/gallery?cat=b"));

    expect(scrollIntoView.mock.contexts).toEqual([
      screen.getByRole("navigation", { name: "Categories" }).lastElementChild,
    ]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
  });

  it("should stay in place when the page of the category changes", async () => {
    const router = setup("/gallery?cat=a");

    await act(() => router.navigate("/gallery?cat=a&page=2"));

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("should leave the position to the browser on going back", async () => {
    const router = setup();
    await act(() => router.navigate("/gallery?cat=b"));
    scrollIntoView.mockClear();

    await act(() => router.navigate(-1));

    expect(router.state.location.search).toBe("");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
