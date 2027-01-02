import { describe, expect, it } from "vitest";
import { getOrderBalance, getSuggestedPayment } from "./order-balance";

const items = [{ price: 18000 }, { price: 9000 }];

describe("getOrderBalance", () => {
  it("owes everything when there are no payments", () => {
    expect(getOrderBalance(items, [])).toEqual({
      total: 27000,
      paid: 0,
      balance: 27000,
    });
  });

  it("subtracts every payment", () => {
    const payments = [{ amount: 13500 }, { amount: 3500 }];

    expect(getOrderBalance(items, payments).balance).toBe(10000);
  });

  it("is 0 when the order is paid", () => {
    expect(getOrderBalance(items, [{ amount: 27000 }]).balance).toBe(0);
  });

  it("is negative when the customer paid too much", () => {
    const { balance } = getOrderBalance([{ price: 9000 }], [{ amount: 13500 }]);

    expect(balance).toBe(-4500);
  });
});

describe("getSuggestedPayment", () => {
  it("suggests half as the first payment", () => {
    expect(getSuggestedPayment(27000, 0)).toBe(13500);
  });

  it("rounds up, because there are no cents", () => {
    expect(getSuggestedPayment(7501, 0)).toBe(3751);
  });

  it("suggests what is left after the deposit", () => {
    expect(getSuggestedPayment(7501, 3751)).toBe(3750);
  });
});
