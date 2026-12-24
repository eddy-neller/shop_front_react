import { MemoryRouter, useLocation } from "react-router";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { partialMock } from "@/lib/utils/tests/partialMock";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import rawSignatures from "@/features/Guestbook/__tests__/fixtures/signatures.json";
import type { Signature } from "@/features/Guestbook/types/signature";

vi.mock("@/features/Guestbook/hooks/useSignatures", () => ({
  useSignatures: vi.fn(),
}));

import { useSignatures } from "@/features/Guestbook/hooks/useSignatures";
import SignatureList from "@/features/Guestbook/components/SignatureList";

const mockUseSignatures = vi.mocked(useSignatures);
const signatures = (rawSignatures as Signature[]).slice(0, 6);

function LocationProbe() {
  const location = useLocation();

  return <div data-testid="location">{location.search}</div>;
}

describe("SignatureList", () => {
  const setup = (path = "/guestbook") =>
    renderComponentQuery(
      <MemoryRouter initialEntries={[path]}>
        <SignatureList />
        <LocationProbe />
      </MemoryRouter>
    );

  const mockPage = (totalPages: number, items = signatures) =>
    mockUseSignatures.mockReturnValue(
      partialMock<ReturnType<typeof useSignatures>>({
        data: { items, totalItems: items.length * totalPages, totalPages },
        isPending: false,
        isError: false,
      })
    );

  beforeEach(() => {
    mockPage(5);
  });

  it("should show a spinner while loading", () => {
    mockUseSignatures.mockReturnValue(
      partialMock<ReturnType<typeof useSignatures>>({
        isPending: true,
        isError: false,
      })
    );
    setup();

    expectSpinnerWhileLoading();
  });

  it("should show an error card when loading fails", () => {
    mockUseSignatures.mockReturnValue(
      partialMock<ReturnType<typeof useSignatures>>({
        isPending: false,
        isError: true,
      })
    );
    setup();

    expect(
      screen.getByText("Error loading the guestbook messages.")
    ).toBeInTheDocument();
  });

  it("should invite visitors to sign an empty guestbook", () => {
    mockPage(1, []);
    setup();

    expect(screen.getByText(/no message yet/i)).toBeInTheDocument();
  });

  it("should render one card per signature", () => {
    setup();

    const list = screen.getByRole("list", { name: "Guestbook messages" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);
    expect(
      within(list).getByText(new RegExp(`^By ${signatures[0].auteur}, `))
    ).toBeInTheDocument();
  });

  it("should read the current page from the URL", () => {
    setup("/guestbook?page=3");

    expect(mockUseSignatures).toHaveBeenCalledWith(3);
  });

  it("should fall back to the first page on an invalid page", () => {
    setup("/guestbook?page=abc");

    expect(mockUseSignatures).toHaveBeenCalledWith(1);
  });

  it("should go to the last page when the requested one is past the end", async () => {
    // Comme l'API : une page au-delà de la fin est vide, mais garde les totaux.
    mockUseSignatures.mockImplementation((page) =>
      partialMock<ReturnType<typeof useSignatures>>({
        data: {
          items: page > 5 ? [] : signatures,
          totalItems: 30,
          totalPages: 5,
        },
        isPending: false,
        isError: false,
      })
    );
    setup("/guestbook?page=99");

    expect(
      await screen.findByRole("list", { name: "Guestbook messages" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("?page=5");
    expect(screen.queryByText(/no message yet/i)).not.toBeInTheDocument();
  });

  it.each([0, 1])(
    "should go back to the first page of an empty guestbook (%i total pages)",
    (totalPages) => {
      mockPage(totalPages, []);
      setup("/guestbook?page=3");

      expect(screen.getByText(/no message yet/i)).toBeInTheDocument();
      expect(screen.getByTestId("location")).toBeEmptyDOMElement();
    }
  );

  it("should write the chosen page into the URL", async () => {
    const user = userEvent.setup();
    setup();

    const [topPagination] = screen.getAllByRole("navigation", {
      name: /pagination/i,
    });
    await user.click(within(topPagination).getByLabelText("Page 2"));

    expect(screen.getByTestId("location")).toHaveTextContent("?page=2");
  });

  it("should drop the page from the URL when going back to page 1", async () => {
    const user = userEvent.setup();
    setup("/guestbook?page=2");

    const [topPagination] = screen.getAllByRole("navigation", {
      name: /pagination/i,
    });
    await user.click(within(topPagination).getByLabelText("Page 1"));

    expect(screen.getByTestId("location")).toBeEmptyDOMElement();
  });

  it("should hide the pagination when everything fits on one page", () => {
    mockPage(1);
    setup();

    expect(
      screen.queryByRole("navigation", { name: /pagination/i })
    ).not.toBeInTheDocument();
  });
});
