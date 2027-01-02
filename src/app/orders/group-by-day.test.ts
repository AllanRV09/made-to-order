import { describe, expect, it } from "vitest";
import { getDayName, groupByDay } from "./group-by-day";

const order = (day: string) => ({ pickupDate: new Date(day) });

describe("groupByDay", () => {
  it("puts late orders apart", () => {
    const { late, days } = groupByDay(
      [order("2026-12-30"), order("2027-01-01")],
      "2027-01-01",
    );

    expect(late).toHaveLength(1);
    expect(days).toHaveLength(1);
  });

  it("groups the orders of the same day", () => {
    const { days } = groupByDay(
      [order("2027-01-02"), order("2027-01-02"), order("2027-01-05")],
      "2027-01-01",
    );

    expect(days.map(({ day, orders }) => [day, orders.length])).toEqual([
      ["2027-01-01", 0],
      ["2027-01-02", 2],
      ["2027-01-05", 1],
    ]);
  });

  it("always shows today", () => {
    expect(groupByDay([], "2027-01-01").days).toEqual([
      { day: "2027-01-01", orders: [] },
    ]);
  });
});

describe("getDayName", () => {
  it("names today and tomorrow", () => {
    expect(getDayName("2026-12-31", "2026-12-31")).toBe("Hoy");
    expect(getDayName("2027-01-01", "2026-12-31")).toBe("Mañana");
    expect(getDayName("2027-01-02", "2026-12-31")).toBe(null);
  });
});
