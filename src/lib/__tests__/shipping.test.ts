import { describe, expect, it } from "vitest";
import {
  FREE_SHIPPING_THRESHOLD,
  calculateShippingCost,
  isShippingMethod,
} from "@/src/lib/shipping";

describe("shipping helpers", () => {
  it("validates supported shipping methods", () => {
    expect(isShippingMethod("reguler")).toBe(true);
    expect(isShippingMethod("express")).toBe(true);
    expect(isShippingMethod("drone")).toBe(false);
  });

  it("charges Rp 25.000 for reguler below threshold and free at or above threshold", () => {
    expect(calculateShippingCost("reguler", FREE_SHIPPING_THRESHOLD - 1)).toBe(
      25_000
    );
    expect(calculateShippingCost("reguler", FREE_SHIPPING_THRESHOLD)).toBe(0);
    expect(calculateShippingCost("reguler", FREE_SHIPPING_THRESHOLD + 500_000)).toBe(
      0
    );
  });

  it("always charges Rp 55.000 for express shipping", () => {
    expect(calculateShippingCost("express", 500_000)).toBe(55_000);
    expect(calculateShippingCost("express", 10_000_000)).toBe(55_000);
  });
});
