import { describe, expect, it } from "vitest";
import { addDays, addMonths, getMonthGrid } from "./days";

describe("addDays", () => {
  it("moves to the next month and year", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("addMonths", () => {
  it("moves to the next and previous year", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
  });
});

describe("getMonthGrid", () => {
  it("has every day of the month", () => {
    expect(getMonthGrid("2027-01").days).toHaveLength(31);
    expect(getMonthGrid("2027-02").days).toHaveLength(28);
    expect(getMonthGrid("2028-02").days).toHaveLength(29);
  });

  it("starts the week on Monday", () => {
    // January 1, 2027 is a Friday: four empty cells before it
    expect(getMonthGrid("2027-01").emptyCells).toBe(4);
    // February 1, 2027 is a Monday
    expect(getMonthGrid("2027-02").emptyCells).toBe(0);
    // August 1, 2027 is a Sunday
    expect(getMonthGrid("2027-08").emptyCells).toBe(6);
  });
});
