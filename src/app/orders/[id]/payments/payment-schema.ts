import { z } from "zod";
import { PaymentMethod } from "@/generated/prisma/enums";
import { priceSchema } from "@/lib/price-schema";

export const paymentSchema = z.object({
  amount: priceSchema.refine(
    (value) => value > 0,
    "El monto tiene que ser mayor que 0.",
  ),
  method: z.enum(PaymentMethod, "Escogé cómo pagó."),
});
