import { OptionType } from "@/generated/prisma/enums";
import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escribí el nombre del producto.")
    .max(100, "El nombre es muy largo."),
  optionTypes: z.array(z.enum(OptionType)),
});
