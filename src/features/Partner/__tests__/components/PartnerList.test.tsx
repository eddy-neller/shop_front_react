import { MemoryRouter, useLocation } from "react-router";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { partialMock } from "@/lib/utils/tests/partialMock";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import rawPartners from "@/features/Partner/__tests__/fixtures/partners.json";
import type { PartnerSummary } from "@/features/Partner/types/partner";

vi.mock("@/features/Partner/hooks/usePartners", () => ({
  usePartners: vi.fn(),
}));

import { usePartners } from "@/features/Partner/hooks/usePartners";
import PartnerList from "@/features/Partner/components/PartnerList";

const mockUsePartners = vi.mocked(usePartners);
const partners: PartnerSummary[] = rawPartners;

function LocationProbe() {
  const location = useLocation();

  return <div data-testid="location">{location.search}</div>;
}

describe("PartnerList", () => {
  const setup = (path = "/partner") =>
    renderComponentQuery(
      <MemoryRouter initialEntries={[path]}>
        <PartnerList />
        <LocationProbe />
      </MemoryRouter>
    );

  const mockPage = (totalPages: number, items = partners) =>
    mockUsePartners.mockReturnValue(
      partialMock<ReturnType<typeof usePartners>>({
        data: { items, totalItems: items.length * totalPages, totalPages },
        isPending: false,
        isError: false,
      })
    );

  beforeEach(() => {
    mockPage(2);
  });

  it("should show a spinner while loading", () => {
    mockUsePartners.mockReturnValue(
      partialMock<ReturnType<typeof usePartners>>({
        isPending: true,
        isError: false,
      })
    );
    setup();

    expectSpinnerWhileLoading();
  });

  it("should show an error card when loading fails", () => {
    mockUsePartners.mockReturnValue(
      partialMock<ReturnType<typeof usePartners>>({
        isPending: false,
        isError: true,
      })
    );
    setup();

    expect(screen.getByText("Error loading the partners.")).toBeInTheDocument();
  });

  it("should say when there is no partner to show", () => {
    mockPage(1, []);
    setup();

    expect(screen.getByText("No partner to show yet.")).toBeInTheDocument();
  });

  it("should render one card per partner", () => {
    setup();

    const list = screen.getByRole("list", { name: "Partner websites" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(partners.length);
    expect(
      within(list).getByRole("link", { name: partners[0].title })
    ).toHaveAttribute("href", `/partner/${partners[0].id}`);
  });

  it("should read the current page from the URL", () => {
    setup("/partner?page=2");

    expect(mockUsePartners).toHaveBeenCalledWith(2);
  });

  it("should go to the last page when the requested one is past the end", () => {
    setup("/partner?page=9");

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
