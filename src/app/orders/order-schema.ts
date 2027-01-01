import { z } from "zod";
import { optionalText } from "@/lib/optional-text";
import { today } from "@/lib/today";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const orderSchema = z.object({
  customerId: z.string().min(1, "Escogé el cliente."),
  pickupDate: z.iso
    .date("Escogé el día en que lo recogen.")
    .refine((value) => value >= today(), "Ese día ya pasó. Escogé otro.")
    .transform((value) => new Date(value)),
  pickupTime: z
    .string()
    .regex(TIME_PATTERN, "Escribí una hora válida.")
    .or(z.literal(""))
    .transform((value) => value || null),
  notes: optionalText(500, "Las notas son muy largas."),
});
