import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Paginate from "@/components/Paginate";

describe("Paginate", () => {
  const onPageChange = vi.fn();

  const setup = (
    pageCount: number,
    currentPage: number,
    overrides?: Partial<{
      previousLabel: string;
      nextLabel: string;
      className: string;
    }>
  ) => {
    return render(
      <Paginate
        pageCount={pageCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
        {...overrides}
      />
    );
  };

  it("should render nothing when pageCount <= 1", () => {
    const { container } = setup(1, 1);
    expect(container).toBeEmptyDOMElement();
  });

  it("should render nothing when pageCount is 0", () => {
    const { container } = setup(0, 1);
    expect(container).toBeEmptyDOMElement();
  });

  it("should render the pagination navigation when pageCount > 1", () => {
    setup(3, 1);
    expect(
      screen.getByRole("navigation", { name: /pagination/i })
    ).toBeInTheDocument();
  });

  it("should display the default Previous and Next labels", () => {
    setup(3, 1);
    expect(screen.getByText("Previous")).toBeInTheDocument();
    expect(screen.getByText("Next")).toBeInTheDocument();
  });

  it("should display the custom previousLabel and nextLabel", () => {
    setup(3, 1, { previousLabel: "Précédent", nextLabel: "Suivant" });
    expect(screen.getByText("Précédent")).toBeInTheDocument();
    expect(screen.getByText("Suivant")).toBeInTheDocument();
  });

  it("should render every page when pageCount <= 7", () => {
    setup(5, 1);
    for (let i = 1; i <= 5; i++) {
      expect(
        screen.getByRole("link", { name: `Page ${i}` })
      ).toBeInTheDocument();
    }
  });

  it("should mark the current page as active (aria-current=page)", () => {
    setup(5, 3);
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("should disable the Previous button on the first page", () => {
    setup(5, 1);
    const prev = screen.getByText("Previous").closest("a");
    expect(prev).toHaveAttribute("aria-disabled", "true");
    expect(prev).toHaveClass("pointer-events-none", "opacity-50");
  });

  it("should disable the Next button on the last page", () => {
    setup(5, 5);
    const next = screen.getByText("Next").closest("a");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveClass("pointer-events-none", "opacity-50");
  });

  it("should call onPageChange with the next page when Next is clicked", async () => {
    setup(5, 2);
    await userEvent.click(screen.getByText("Next").closest("a")!);
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("should call onPageChange with the previous page when Previous is clicked", async () => {
    setup(5, 3);
    await userEvent.click(screen.getByText("Previous").closest("a")!);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("should call onPageChange with the clicked page number", async () => {
    setup(5, 1);
    await userEvent.click(screen.getByRole("link", { name: "Page 4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it("should not call onPageChange when the clicked page is already active", async () => {
    setup(5, 3);
    await userEvent.click(screen.getByRole("link", { name: "Page 3" }));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("should not call onPageChange on Previous when page = 1", async () => {
    setup(5, 1);
    await userEvent.click(screen.getByText("Previous").closest("a")!);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("should not call onPageChange on Next when page is the last one", async () => {
    setup(5, 5);
    await userEvent.click(screen.getByText("Next").closest("a")!);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  describe("getPageItems — ellipsis and truncation", () => {
    // Le CSS choisit entre les cases d'une liste étroite et celles d'une
    // large ; jsdom ne l'applique pas, on lit donc les classes.
    const readItems = (hiddenClass: string) =>
      screen
        .getAllByRole("listitem")
        .slice(1, -1)
        .filter((item) => !item.classList.contains(hiddenClass))
        .map((item) =>
          /^\d+$/.test(item.textContent) ? item.textContent : "…"
        );

    it("should display ellipsis-end and the last page when currentPage <= 4 (pageCount > 7)", () => {
      setup(10, 2);
      const links = screen.getAllByRole("link", { name: /Page \d+/ });
      const pageNumbers = links.map((l) => Number(l.textContent));
      expect(pageNumbers).toEqual([1, 2, 3, 4, 5, 10]);
      expect(screen.getAllByText("More pages")).toHaveLength(1);
    });

    it("should display ellipsis-start and the first page when currentPage >= pageCount - 3 (pageCount > 7)", () => {
      setup(10, 8);
      const links = screen.getAllByRole("link", { name: /Page \d+/ });
      const pageNumbers = links.map((l) => Number(l.textContent));
      expect(pageNumbers).toEqual([1, 6, 7, 8, 9, 10]);
      expect(readItems("@lg:hidden")).toEqual([
        "1",
        "…",
        "6",
        "7",
        "8",
        "9",
        "10",
      ]);
    });

    it("should display two ellipses in the middle of the pagination (pageCount > 7)", () => {
      setup(15, 8);
      const links = screen.getAllByRole("link", { name: /Page \d+/ });
      const pageNumbers = links.map((l) => Number(l.textContent));
      expect(pageNumbers).toEqual([1, 7, 8, 9, 15]);
      expect(screen.getAllByText("More pages")).toHaveLength(2);
    });

    it.each([
      [1, ["1", "2", "3", "…", "12"]],
      [2, ["1", "2", "3", "…", "12"]],
      [3, ["1", "…", "3", "…", "12"]],
      [6, ["1", "…", "6", "…", "12"]],
      [10, ["1", "…", "10", "…", "12"]],
      [11, ["1", "…", "10", "11", "12"]],
      [12, ["1", "…", "10", "11", "12"]],
    ])(
      "should keep five items at most in a narrow list, on page %i",
      (currentPage, expected) => {
        setup(12, currentPage);
        expect(readItems("@max-lg:hidden")).toEqual(expected);
      }
    );

    it("should show every page in a narrow list when they fit", () => {
      setup(5, 3);
      expect(readItems("@max-lg:hidden")).toEqual(["1", "2", "3", "4", "5"]);
    });
  });

  describe("scroll", () => {
    const scrollIntoView = vi.fn();

    beforeEach(() => {
      // Absent de jsdom.
      Element.prototype.scrollIntoView = scrollIntoView;
    });

    afterEach(() => {
      Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    });

    const setupList = () => {
      const pagination = (
        <Paginate pageCount={3} currentPage={1} onPageChange={onPageChange} />
      );
      render(
        <div>
          {pagination}
          <ul aria-label="List" />
          {pagination}
        </div>
      );

      return screen.getAllByRole("navigation", { name: /pagination/i });
    };

    it("should go back to the top pagination from the bottom one", async () => {
      const [top, bottom] = setupList();

      await userEvent.click(
        within(bottom).getByRole("link", { name: "Page 2" })
      );

      expect(scrollIntoView.mock.contexts).toEqual([top]);
      expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it("should stay in place from the top pagination", async () => {
      const [top] = setupList();

      await userEvent.click(within(top).getByRole("link", { name: "Page 2" }));

      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it("should stay in place when the clicked page is already active", async () => {
      const [, bottom] = setupList();

      await userEvent.click(
        within(bottom).getByRole("link", { name: "Page 1" })
      );

      expect(scrollIntoView).not.toHaveBeenCalled();
    });
  });
});
