import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  clampQuantity,
} from "@/features/Shop/utils/quantity";

describe("clampQuantity", () => {
  it("should keep values within the default bounds", () => {
    expect(clampQuantity(0)).toBe(MIN_QUANTITY);
    expect(clampQuantity(150)).toBe(MAX_QUANTITY);
    expect(clampQuantity(42)).toBe(42);
  });

  it("should respect custom bounds", () => {
    expect(clampQuantity(1, 5, 10)).toBe(5);
    expect(clampQuantity(20, 5, 10)).toBe(10);
  });
});
