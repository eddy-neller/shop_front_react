import "@/lib/utils/tests/mocks/mockRouterHelper";
import { screen } from "@testing-library/react";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { MODULE_CARDS, SHOP_CARD } from "@/components/home/homeCards";
import HomeCard from "@/components/home/HomeCard";

describe("HomeCard", () => {
  const setup = (card = SHOP_CARD) =>
    renderComponentQuery(<HomeCard card={card} />);

  it("should render the title, description and link of the card", () => {
    setup();

    expect(
      screen.getByRole("heading", { level: 2, name: "Shop" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/browse the catalog by category/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /visit the shop/i })
    ).toHaveAttribute("href", "/products");
  });

  it("should render each paragraph of a multi-paragraph description", () => {
    const guestbook = MODULE_CARDS.find((card) => card.id === "guestbook");
    if (!guestbook) throw new Error("The guestbook card is missing");
    setup(guestbook);

    expect(screen.getByText(/^A guestbook is a book/).tagName).toBe("P");
    expect(
      screen.getByText(/^In a restaurant, at a wedding/)
    ).toBeInTheDocument();
    expect(screen.getByText(/^Its main purpose/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /see all signatures/i })
    ).toHaveAttribute("href", "/guestbook");
  });
});
