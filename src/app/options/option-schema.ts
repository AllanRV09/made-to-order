import { z } from "zod";
import { OptionType } from "@/generated/prisma/enums";

export const optionSchema = z.object({
  type: z.enum(OptionType, "Escogé el tipo de opción."),
  name: z
    .string()
    .trim()
    .min(1, "Escribí el nombre de la opción.")
    .max(100, "El nombre es muy largo."),
});
