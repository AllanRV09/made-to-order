import { describe, expect, it } from "vitest";
import { canMoveOrder } from "./order-status";

describe("canMoveOrder", () => {
  it("moves forward one step at a time", () => {
    expect(canMoveOrder("PENDING", "READY")).toBe(true);
    expect(canMoveOrder("READY", "DELIVERED")).toBe(true);
  });

  it("does not skip steps", () => {
    expect(canMoveOrder("PENDING", "DELIVERED")).toBe(false);
  });

  it("can go back one step to fix a mistake", () => {
    expect(canMoveOrder("DELIVERED", "READY")).toBe(true);
    expect(canMoveOrder("CANCELLED", "PENDING")).toBe(true);
  });

  it("does not cancel a delivered order", () => {
    expect(canMoveOrder("DELIVERED", "CANCELLED")).toBe(false);
  });
});
