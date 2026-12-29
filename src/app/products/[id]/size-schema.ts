import { priceSchema } from "@/lib/price-schema";
import { z } from "zod";

export const sizeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escribí el nombre del tamaño.")
    .max(100, "El nombre es muy largo."),
  price: priceSchema,
});
