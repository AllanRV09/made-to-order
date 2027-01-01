import { z } from "zod";
import { optionalText } from "@/lib/optional-text";
import { today } from "@/lib/today";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const pickupDateSchema = z.iso.date("Escogé el día en que lo recogen.");

export const orderSchema = z.object({
  customerId: z.string().min(1, "Escogé el cliente."),
  pickupDate: pickupDateSchema
    .refine((value) => value >= today(), "Ese día ya pasó. Escogé otro.")
    .transform((value) => new Date(value)),
  pickupTime: z
    .string()
    .regex(TIME_PATTERN, "Escribí una hora válida.")
    .or(z.literal(""))
    .transform((value) => value || null),
  notes: optionalText(500, "Las notas son muy largas."),
});

// An order that is already late can still be edited
export const orderUpdateSchema = orderSchema.extend({
  pickupDate: pickupDateSchema.transform((value) => new Date(value)),
});
