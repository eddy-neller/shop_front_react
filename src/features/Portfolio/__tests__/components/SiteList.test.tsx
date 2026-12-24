import { MemoryRouter, useLocation } from "react-router";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { partialMock } from "@/lib/utils/tests/partialMock";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import rawSites from "@/features/Portfolio/__tests__/fixtures/sites.json";
import type { SiteSummary } from "@/features/Portfolio/types/site";

vi.mock("@/features/Portfolio/hooks/useSites", () => ({
  useSites: vi.fn(),
}));

import { useSites } from "@/features/Portfolio/hooks/useSites";
import SiteList from "@/features/Portfolio/components/SiteList";

const mockUseSites = vi.mocked(useSites);
const sites: SiteSummary[] = rawSites;

function LocationProbe() {
  const location = useLocation();

  return <div data-testid="location">{location.search}</div>;
}

describe("SiteList", () => {
  const setup = (path = "/portfolio") =>
    renderComponentQuery(
      <MemoryRouter initialEntries={[path]}>
        <SiteList />
        <LocationProbe />
      </MemoryRouter>
    );

  const mockPage = (totalPages: number, items = sites) =>
    mockUseSites.mockReturnValue(
      partialMock<ReturnType<typeof useSites>>({
        data: { items, totalItems: items.length * totalPages, totalPages },
        isPending: false,
        isError: false,
      })
    );

  beforeEach(() => {
    mockPage(2);
  });

  it("should show a spinner while loading", () => {
    mockUseSites.mockReturnValue(
      partialMock<ReturnType<typeof useSites>>({
        isPending: true,
        isError: false,
      })
    );
    setup();

    expectSpinnerWhileLoading();
  });

  it("should show an error card when loading fails", () => {
    mockUseSites.mockReturnValue(
      partialMock<ReturnType<typeof useSites>>({
        isPending: false,
        isError: true,
      })
    );
    setup();

    expect(
      screen.getByText("Error loading the portfolio websites.")
    ).toBeInTheDocument();
  });

  it("should say when there is no website to show", () => {
    mockPage(1, []);
    setup();

    expect(screen.getByText("No website to show yet.")).toBeInTheDocument();
  });

  it("should render one card per site", () => {
    setup();

    const list = screen.getByRole("list", { name: "Portfolio websites" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(sites.length);
    expect(
      within(list).getByRole("link", { name: sites[0].title })
    ).toHaveAttribute("href", `/portfolio/${sites[0].id}`);
  });

  it("should read the current page from the URL", () => {
    setup("/portfolio?page=2");

    expect(mockUseSites).toHaveBeenCalledWith(2);
  });

  it("should go to the last page when the requested one is past the end", () => {
    setup("/portfolio?page=9");

    expect(screen.getByTestId("location")).toHaveTextContent("?page=2");
  });

  it("should write the chosen page into the URL", async () => {
    const user = userEvent.setup();
    setup();

    const [topPagination] = screen.getAllByRole("navigation", {
      name: /pagination/i,
    });
    await user.click(within(topPagination).getByLabelText("Page 2"));

    expect(screen.getByTestId("location")).toHaveTextContent("?page=2");
  });

  it("should hide the pagination when everything fits on one page", () => {
    mockPage(1);
    setup();

    expect(
      screen.queryByRole("navigation", { name: /pagination/i })
    ).not.toBeInTheDocument();
  });
});
