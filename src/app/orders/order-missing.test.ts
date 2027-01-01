import { describe, expect, it } from "vitest";
import { getOrderMissing } from "./order-missing";

const cake = {
  productName: "Queque seco",
  sizeName: "20 porciones",
  price: 18000,
  options: [{ type: "FLAVOR" as const }],
  product: {
    optionTypes: ["FLAVOR" as const, "FILLING" as const],
    sizes: [{}],
  },
};

describe("getOrderMissing", () => {
  it("is empty when the order is complete", () => {
    expect(getOrderMissing([cake])).toEqual([]);
  });

  it("asks for products when the order has none", () => {
    expect(getOrderMissing([])).toEqual(["Falta agregar qué lleva."]);
  });

  it("lists everything an item is missing", () => {
    const item = { ...cake, sizeName: null, price: null, options: [] };

    expect(getOrderMissing([cake, item])).toEqual([
      "Queque seco: falta el tamaño, el sabor del pan, el precio.",
    ]);
  });

  it("only asks for what the product uses", () => {
    const cookies = {
      productName: "Galletas",
      sizeName: null,
      price: 5000,
      options: [],
      product: { optionTypes: [], sizes: [] },
    };

    expect(getOrderMissing([cookies])).toEqual([]);
  });
});
