import "@/lib/utils/tests/mocks/mockAuthHelper";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  useCart,
  useClearCart,
  useIsCartMutating,
  useRemoveCartLine,
  useUpdateCartLine,
} from "@/features/Shop/hooks/useCart";
import rawCart from "@/features/Shop/__tests__/fixtures/cart.json";
import rawEmptyCart from "@/features/Shop/__tests__/fixtures/cart-empty.json";
import type { Cart } from "@/features/Shop/types/cart";
import { expectSpinnerWhileLoading } from "@/lib/utils/tests/base-tests";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { partialMock } from "@/lib/utils/tests/partialMock";

vi.mock("@/features/Shop/hooks/useCart", () => ({
  useCart: vi.fn(),
  useIsCartMutating: vi.fn(),
  useUpdateCartLine: vi.fn(),
  useRemoveCartLine: vi.fn(),
  useClearCart: vi.fn(),
}));

const cart = rawCart as Cart;
const emptyCart = rawEmptyCart as Cart;

describe("CartPage", () => {
  const clearCart = vi.fn();

  const setup = ({
    data,
    isLoading = false,
    isMutating = false,
  }: {
    data?: Cart;
    isLoading?: boolean;
    isMutating?: boolean;
  }) => {
    vi.mocked(useCart).mockReturnValue(
      partialMock<ReturnType<typeof useCart>>({ data, isLoading })
    );
    vi.mocked(useIsCartMutating).mockReturnValue(isMutating);
    vi.mocked(useUpdateCartLine).mockReturnValue(
      partialMock<ReturnType<typeof useUpdateCartLine>>({ mutate: vi.fn() })
    );
    vi.mocked(useRemoveCartLine).mockReturnValue(
      partialMock<ReturnType<typeof useRemoveCartLine>>({ mutate: vi.fn() })
    );
    vi.mocked(useClearCart).mockReturnValue(
      partialMock<ReturnType<typeof useClearCart>>({ mutate: clearCart })
    );

    return renderPage("/cart");
  };

  it("should render a spinner while the cart is loading", async () => {
    setup({ isLoading: true });

    await screen.findByRole("status");
    expectSpinnerWhileLoading();
  });

  it("should render the empty state", async () => {
    setup({ data: emptyCart });

    expect(await screen.findByText("Your cart is empty.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Continue shopping" })
    ).toHaveAttribute("href", "/products");
  });

  it("should render cart lines and subtotal", async () => {
    setup({ data: cart });

    expect(await screen.findByText("Mechanical Keyboard")).toBeInTheDocument();
    expect(screen.getAllByText("€259.98")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: "Clear cart" })
    ).toBeInTheDocument();
  });

  it("should clear the cart when the clear button is clicked", async () => {
    const user = userEvent.setup();
    setup({ data: cart });

    await user.click(await screen.findByRole("button", { name: "Clear cart" }));

    expect(clearCart).toHaveBeenCalled();
  });

  it("should disable the clear button while a cart mutation runs", async () => {
    setup({ data: cart, isMutating: true });

    expect(
      await screen.findByRole("button", { name: "Clear cart" })
    ).toBeDisabled();
  });
});
