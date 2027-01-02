import { describe, expect, it } from "vitest";
import { getSales, getTopProducts } from "./month-summary";

function item(productName: string, price: number, productId = productName) {
  return { productId, productName, price };
}

describe("getSales", () => {
  it("is all 0 without orders", () => {
    expect(getSales([])).toEqual({ count: 0, sold: 0, paid: 0, pending: 0 });
  });

  it("adds up the orders", () => {
    const orders = [
      { items: [item("Queque", 20000)], payments: [{ amount: 10000 }] },
      { items: [item("Alfajores", 5000)], payments: [{ amount: 5000 }] },
    ];

    expect(getSales(orders)).toEqual({
      count: 2,
      sold: 25000,
      paid: 15000,
      pending: 10000,
    });
  });

  it("does not use the credit of a customer to pay the debt of another", () => {
    const orders = [
      { items: [item("Queque", 20000)], payments: [] },
      { items: [item("Alfajores", 5000)], payments: [{ amount: 8000 }] },
    ];

    expect(getSales(orders)).toEqual({
      count: 2,
      sold: 25000,
      paid: 5000,
      pending: 20000,
    });
  });
});

describe("getTopProducts", () => {
  it("counts orders, not lines or units", () => {
    const orders = [
      { items: [item("Cupcakes", 1), item("Cupcakes", 1)], payments: [] },
      { items: [item("Queque", 1)], payments: [] },
      { items: [item("Queque", 1)], payments: [] },
    ];

    expect(getTopProducts(orders)).toEqual([
      { name: "Queque", count: 2 },
      { name: "Cupcakes", count: 1 },
    ]);
  });

  it("joins a product that changed its name, with the newest name", () => {
    const orders = [
      { items: [item("Queque", 1, "p1")], payments: [] },
      { items: [item("Queque seco", 1, "p1")], payments: [] },
    ];

    expect(getTopProducts(orders)).toEqual([{ name: "Queque seco", count: 2 }]);
  });

  it("stops at the limit", () => {
    const orders = [
      { items: [item("A", 1), item("B", 1), item("C", 1)], payments: [] },
    ];

    expect(getTopProducts(orders, 2)).toHaveLength(2);
  });
});
