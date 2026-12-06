import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import { partialMock } from "@/lib/utils/tests/partialMock";
import rawProduct from "@/features/Shop/__tests__/fixtures/product.json";
import type { ShopProductDetail } from "@/features/Shop/types/catalog";

vi.mock("@/features/Shop/hooks/useAddToCartAction");

import { useAddToCartAction } from "@/features/Shop/hooks/useAddToCartAction";
import ProductCartControls from "@/features/Shop/components/Catalog/ProductCartControls";

const product: ShopProductDetail = rawProduct;
const handleAddToCart = vi.fn();

describe("ProductCartControls", () => {
  const setup = (isMutating = false) => {
    vi.mocked(useAddToCartAction).mockReturnValue(
      partialMock<ReturnType<typeof useAddToCartAction>>({
        handleAddToCart,
        isMutating,
      })
    );
    return renderComponentQuery(<ProductCartControls productId={product.id} />);
  };

  it("should start with a quantity of one", () => {
    setup();

    expect(screen.getByRole("spinbutton", { name: /quantity/i })).toHaveValue(
      1
    );
  });

  it("should add the chosen quantity of the product to the cart", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(
      screen.getByRole("button", { name: /increase quantity/i })
    );
    await user.click(screen.getByRole("button", { name: /add to cart/i }));

    expect(handleAddToCart).toHaveBeenCalledWith(product.id, 2);
  });

  it("should disable the controls while the cart is updating", () => {
    setup(true);

    expect(screen.getByRole("button", { name: /add to cart/i })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /increase quantity/i })
    ).toBeDisabled();
  });
});
