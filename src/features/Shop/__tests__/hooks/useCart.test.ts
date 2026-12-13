import "@/lib/utils/tests/mocks/mockAuthHelper";
import { act, waitFor } from "@testing-library/react";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import {
  useAddToCart,
  useCart,
  useClearCart,
  useIsCartMutating,
  useRemoveCartLine,
  useUpdateCartLine,
} from "@/features/Shop/hooks/useCart";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartLine,
  updateCartLine,
} from "@/features/Shop/lib/api/cart";
import rawCart from "@/features/Shop/__tests__/fixtures/cart-empty.json";
import type { Cart } from "@/features/Shop/types/cart";
import { renderHookTest } from "@/lib/utils/tests/renderHook";

vi.mock("@/features/Shop/lib/api/cart", () => ({
  getCart: vi.fn(),
  addToCart: vi.fn(),
  updateCartLine: vi.fn(),
  removeCartLine: vi.fn(),
  clearCart: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const cart = rawCart as Cart;

const authUser = { id: "user-1", roles: [] };
const cartKey = ["shop", "cart", "mine", authUser.id];

describe("cart hooks", () => {
  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(authUser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("loads the authenticated customer cart", async () => {
    vi.mocked(getCart).mockResolvedValue(cart);
    const { result } = renderHookTest({ useHook: useCart });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(cart);
  });

  it("does not load a cart for a visitor", () => {
    vi.mocked(useAuthUser).mockReturnValue(null);
    const { result } = renderHookTest({ useHook: useCart });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getCart).not.toHaveBeenCalled();
  });

  it("adds a product and updates the cart cache", async () => {
    vi.mocked(addToCart).mockResolvedValue(cart);
    const { result, queryClient } = renderHookTest({ useHook: useAddToCart });
    const setQueryData = vi.spyOn(queryClient, "setQueryData");

    result.current.mutate({ productId: "product-id", quantity: 1 });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(setQueryData).toHaveBeenCalledWith(
      cartKey,
      cart
    );
  });

  it("updates a line and updates the cart cache", async () => {
    vi.mocked(updateCartLine).mockResolvedValue(cart);
    const { result, queryClient } = renderHookTest({
      useHook: useUpdateCartLine,
    });
    const setQueryData = vi.spyOn(queryClient, "setQueryData");

    result.current.mutate({ productId: "product-id", quantity: 2 });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(setQueryData).toHaveBeenCalledWith(
      cartKey,
      cart
    );
  });

  it("invalidates the cart after removing a line", async () => {
    vi.mocked(removeCartLine).mockResolvedValue();
    const { result, queryClient } = renderHookTest({
      useHook: useRemoveCartLine,
    });
    const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate("product-id");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: cartKey,
    });
  });

  it("invalidates the cart after clearing it", async () => {
    vi.mocked(clearCart).mockResolvedValue();
    const { result, queryClient } = renderHookTest({ useHook: useClearCart });
    const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: cartKey,
    });
  });

  it("should report a cart mutation in flight to any other consumer", async () => {
    let resolveAdd!: (value: Cart) => void;
    vi.mocked(addToCart).mockReturnValue(
      new Promise<Cart>((resolve) => {
        resolveAdd = resolve;
      })
    );

    // Les deux hooks partagent le même QueryClient, comme deux composants distincts.
    const { result } = renderHookTest({
      useHook: () => ({ add: useAddToCart(), isMutating: useIsCartMutating() }),
    });

    expect(result.current.isMutating).toBe(false);

    act(() => result.current.add.mutate({ productId: "product-id", quantity: 1 }));
    await waitFor(() => expect(result.current.isMutating).toBe(true));

    await act(async () => resolveAdd(cart));
    await waitFor(() => expect(result.current.isMutating).toBe(false));
  });
});
