import { z } from "zod";

// Accepts "3000" and "3.000", but not "3.5"
const PRICE_PATTERN = /^(\d+|\d{1,3}(\.\d{3})+)$/;

export const priceSchema = z
  .string()
  .trim()
  .regex(PRICE_PATTERN, "Escribí un precio sin decimales, como 3000.")
  .transform((value) => Number(value.replaceAll(".", "")))
  .pipe(z.number().max(1_000_000, "El precio es muy alto."));
