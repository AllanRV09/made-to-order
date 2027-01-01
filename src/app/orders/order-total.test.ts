import { describe, expect, it } from "vitest";
import { getOrderTotal } from "./order-total";

describe("getOrderTotal", () => {
  it("adds the price of every item", () => {
    expect(getOrderTotal([{ price: 18000 }, { price: 9000 }])).toBe(27000);
  });

  it("counts an item without a price as 0", () => {
    expect(getOrderTotal([{ price: 18000 }, { price: null }])).toBe(18000);
  });

  it("is 0 when the order has no items", () => {
    expect(getOrderTotal([])).toBe(0);
  });
});
