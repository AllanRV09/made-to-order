import type { PaymentMethod } from "@/generated/prisma/enums";

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  SINPE: "SINPE",
  CASH: "Efectivo",
  TRANSFER: "Transferencia",
};
