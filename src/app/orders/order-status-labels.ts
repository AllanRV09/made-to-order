import type { OrderStatus } from "@/generated/prisma/enums";

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  IN_PROGRESS: "En preparación",
  READY: "Listo",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
};
