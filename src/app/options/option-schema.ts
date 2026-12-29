import { z } from "zod";
import { OptionType } from "@/generated/prisma/enums";

// Accepts "3000" and "3.000", but not "3.5"
const PRICE_PATTERN = /^(\d+|\d{1,3}(\.\d{3})+)$/;

export const optionSchema = z.object({
  type: z.enum(OptionType, "Escogé el tipo de opción."),
  name: z
    .string()
    .trim()
    .min(1, "Escribí el nombre de la opción.")
    .max(100, "El nombre es muy largo."),
  extraPrice: z
    .string()
    .trim()
    .regex(PRICE_PATTERN, "Escribí un precio sin decimales, como 3000.")
    .transform((value) => Number(value.replaceAll(".", "")))
    .pipe(z.number().max(1_000_000, "El precio es muy alto.")),
});
