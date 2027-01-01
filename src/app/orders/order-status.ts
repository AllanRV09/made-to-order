import type { OrderStatus } from "@/generated/prisma/enums";

// Which statuses an order can move to from each one
const ALLOWED_MOVES: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["READY", "CANCELLED"],
  IN_PROGRESS: ["READY", "CANCELLED"],
  READY: ["DELIVERED", "PENDING", "CANCELLED"],
  DELIVERED: ["READY"],
  CANCELLED: ["PENDING"],
};

export function canMoveOrder(from: OrderStatus, to: OrderStatus) {
  return ALLOWED_MOVES[from]?.includes(to) ?? false;
}
