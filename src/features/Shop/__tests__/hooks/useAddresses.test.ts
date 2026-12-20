import { waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { Mock, vi } from "vitest";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import {
  useAddresses,
  useAddress,
  useCreateAddress,
  useDeleteAddress,
  useSetDefaultAddress,
  useUpdateAddress,
} from "@/features/Shop/hooks/useAddresses";
import {
  getAddresses,
  getAddress,
  createAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
} from "@/features/Shop/lib/api/addresses";
import rawAddresses from "@/features/Shop/__tests__/fixtures/addresses.json";
import type {
  ShopAddress,
  ShopAddressCreatePayload,
  ShopAddressUpdatePayload,
} from "@/features/Shop/types/address";
import type { AuthUser } from "@/features/User/types/user";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";

vi.mock("@/features/Shop/lib/api/addresses", () => ({
  getAddresses: vi.fn(),
  getAddress: vi.fn(),
  createAddress: vi.fn(),
  updateAddress: vi.fn(),
  deleteAddress: vi.fn(),
  setDefaultAddress: vi.fn(),
}));

const mockGetAddresses = getAddresses as Mock;
const mockGetAddress = getAddress as Mock;
const mockCreateAddress = createAddress as Mock;
const mockUpdateAddress = updateAddress as Mock;
const mockDeleteAddress = deleteAddress as Mock;
const mockSetDefaultAddress = setDefaultAddress as Mock;

const authUser: AuthUser = {
  id: "user-1",
  roles: [],
};
const addressesKey = ["shop", "addresses", authUser.id];
const addressKey = (id: string) => ["shop", "address", authUser.id, id];

describe("useAddresses hooks", () => {
  const addresses = rawAddresses as ShopAddress[];
  const address = addresses[0];

  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(authUser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("useAddresses", () => {
    it("loads the address list", async () => {
      mockGetAddresses.mockResolvedValueOnce(addresses);

      const { result } = renderHookTest({ useHook: () => useAddresses() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(addresses);
      expect(getAddresses).toHaveBeenCalled();
    });

    it("does not fetch when the user is not authenticated", () => {
      vi.mocked(useAuthUser).mockReturnValue(null);

      const { result } = renderHookTest({ useHook: () => useAddresses() });

      expect(result.current.fetchStatus).toBe("idle");
      expect(getAddresses).not.toHaveBeenCalled();
    });

    it("handles an API error", async () => {
      mockGetAddresses.mockRejectedValueOnce(new Error("API error"));

      const { result } = renderHookTest({ useHook: () => useAddresses() });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(new Error("API error"));
    });

    // Anti-fuite entre comptes : sur un QueryClient partagé, se reconnecter avec
    // un autre id produit une clé différente, donc un fetch neuf — jamais le
    // cache du compte précédent.
    it("does not serve another account's cached data after re-login", async () => {
      const otherAddresses = [{ ...address, id: "other-1" }] as ShopAddress[];
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });

      mockGetAddresses.mockResolvedValueOnce(addresses);
      const first = renderHookTest({
        useHook: () => useAddresses(),
        queryClient,
      });
      await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
      expect(first.result.current.data).toEqual(addresses);

      vi.mocked(useAuthUser).mockReturnValue({ ...authUser, id: "user-2" });
      mockGetAddresses.mockResolvedValueOnce(otherAddresses);
      const second = renderHookTest({
        useHook: () => useAddresses(),
        queryClient,
      });
      await waitFor(() => expect(second.result.current.isSuccess).toBe(true));

      expect(second.result.current.data).toEqual(otherAddresses);
      expect(getAddresses).toHaveBeenCalledTimes(2);
    });
  });

  describe("useAddress", () => {
    it("loads an address by id", async () => {
      mockGetAddress.mockResolvedValueOnce(address);

      const { result } = renderHookTest({
        useHook: () => useAddress(address.id),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(address);
      expect(getAddress).toHaveBeenCalledWith(address.id);
    });

    it("does not fetch without an id", () => {
      const { result } = renderHookTest({
        useHook: () => useAddress(undefined),
      });

      expect(result.current.fetchStatus).toBe("idle");
      expect(getAddress).not.toHaveBeenCalled();
    });

    it("does not fetch when the user is not authenticated", () => {
      vi.mocked(useAuthUser).mockReturnValue(null);

      const { result } = renderHookTest({
        useHook: () => useAddress(address.id),
      });

      expect(result.current.fetchStatus).toBe("idle");
      expect(getAddress).not.toHaveBeenCalled();
    });

    it("throws when queryFn is called without an id", async () => {
      const { result } = renderHookTest({
        useHook: () => useAddress(undefined),
      });

      const refetchResult = await result.current.refetch();

      expect(refetchResult.isError).toBe(true);
      expect((refetchResult.error as Error).message).toBe("ID not found.");
    });

    it("handles an API error", async () => {
      mockGetAddress.mockRejectedValueOnce(new Error("API error"));

      const { result } = renderHookTest({
        useHook: () => useAddress(address.id),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(new Error("API error"));
    });
  });

  describe("useCreateAddress", () => {
    const payload: ShopAddressCreatePayload = {
      name: "Bureau",
      firstname: "Jean",
      lastname: "Dupont",
      address: "1 rue de la Paix",
      zip: "75001",
      city: "Paris",
      country: "France",
      phone: "+33 1 00 00 00 00",
    };

    it("creates an address and returns the created resource", async () => {
      mockCreateAddress.mockResolvedValueOnce(address);

      const { result } = renderHookTest({ useHook: () => useCreateAddress() });

      result.current.mutate(payload);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(address);
      expect(createAddress).toHaveBeenCalledWith(payload);
    });

    it("invalidates the addresses cache after creation", async () => {
      mockCreateAddress.mockResolvedValueOnce(address);
      mockGetAddresses.mockResolvedValue(addresses);

      const { result, queryClient } = renderHookTest({
        useHook: () => useCreateAddress(),
      });

      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate(payload);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(invalidateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ queryKey: addressesKey })
      );
    });

    it("handles an API error", async () => {
      mockCreateAddress.mockRejectedValueOnce(new Error("API error"));

      const { result } = renderHookTest({ useHook: () => useCreateAddress() });

      result.current.mutate(payload);

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(new Error("API error"));
    });
  });

  describe("useUpdateAddress", () => {
    const payload: ShopAddressUpdatePayload = { city: "Lyon" };
    const updatedAddress: ShopAddress = { ...address, city: "Lyon" };

    it("updates an address and returns the updated resource", async () => {
      mockUpdateAddress.mockResolvedValueOnce(updatedAddress);

      const { result } = renderHookTest({ useHook: () => useUpdateAddress() });

      result.current.mutate({ id: address.id, data: payload });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(updatedAddress);
      expect(updateAddress).toHaveBeenCalledWith(address.id, payload);
    });

    it("updates the individual address cache entry after update", async () => {
      mockUpdateAddress.mockResolvedValueOnce(updatedAddress);

      const { result, queryClient } = renderHookTest({
        useHook: () => useUpdateAddress(),
      });

      const setQueryDataSpy = vi.spyOn(queryClient, "setQueryData");

      result.current.mutate({ id: address.id, data: payload });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(setQueryDataSpy).toHaveBeenCalledWith(
        addressKey(address.id),
        updatedAddress
      );
    });

    it("invalidates the addresses cache after update", async () => {
      mockUpdateAddress.mockResolvedValueOnce(updatedAddress);

      const { result, queryClient } = renderHookTest({
        useHook: () => useUpdateAddress(),
      });

      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate({ id: address.id, data: payload });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(invalidateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ queryKey: addressesKey })
      );
    });

    it("handles an API error", async () => {
      mockUpdateAddress.mockRejectedValueOnce(new Error("API error"));

      const { result } = renderHookTest({ useHook: () => useUpdateAddress() });

      result.current.mutate({ id: address.id, data: payload });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(new Error("API error"));
    });
  });

  describe("useDeleteAddress", () => {
    it("deletes an address", async () => {
      mockDeleteAddress.mockResolvedValueOnce(undefined);

      const { result } = renderHookTest({ useHook: () => useDeleteAddress() });

      result.current.mutate(address.id);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(deleteAddress).toHaveBeenCalledWith(address.id);
    });

    it("invalidates the addresses cache after deletion", async () => {
      mockDeleteAddress.mockResolvedValueOnce(undefined);

      const { result, queryClient } = renderHookTest({
        useHook: () => useDeleteAddress(),
      });

      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate(address.id);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(invalidateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ queryKey: addressesKey })
      );
    });

    it("handles an API error", async () => {
      mockDeleteAddress.mockRejectedValueOnce(new Error("API error"));

      const { result } = renderHookTest({ useHook: () => useDeleteAddress() });

      result.current.mutate(address.id);

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(new Error("API error"));
    });
  });

  describe("useSetDefaultAddress", () => {
    it("sets an address as default", async () => {
      mockSetDefaultAddress.mockResolvedValueOnce(address);

      const { result } = renderHookTest({
        useHook: () => useSetDefaultAddress(),
      });

      result.current.mutate(address.id);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(address);
      expect(setDefaultAddress).toHaveBeenCalledWith(address.id);
    });

    it("updates caches after setting the default address", async () => {
      mockSetDefaultAddress.mockResolvedValueOnce(address);

      const { result, queryClient } = renderHookTest({
        useHook: () => useSetDefaultAddress(),
      });
      const setQueryDataSpy = vi.spyOn(queryClient, "setQueryData");
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

      result.current.mutate(address.id);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(setQueryDataSpy).toHaveBeenCalledWith(
        addressKey(address.id),
        address
      );
      expect(invalidateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ queryKey: addressesKey })
      );
    });

    it("handles an API error", async () => {
      mockSetDefaultAddress.mockRejectedValueOnce(new Error("API error"));

      const { result } = renderHookTest({
        useHook: () => useSetDefaultAddress(),
      });

      result.current.mutate(address.id);

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(new Error("API error"));
    });
  });
});
