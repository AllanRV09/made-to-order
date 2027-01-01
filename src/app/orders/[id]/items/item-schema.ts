import { z } from "zod";
import { optionalText } from "@/lib/optional-text";
import { priceSchema } from "@/lib/price-schema";

export const itemSchema = z.object({
  quantity: z
    .string()
    .trim()
    .regex(/^[1-9]\d{0,2}$/, "Escribí una cantidad de 1 a 999.")
    .transform(Number),
  // The price can be added later, so an empty field is saved as null
  price: z.preprocess((value) => value || null, priceSchema.nullable()),
  notes: optionalText(500, "La nota es muy larga."),
});
