import { optionalText } from "@/lib/optional-text";
import { z } from "zod";

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escribí el nombre del cliente.")
    .max(100, "El nombre es muy largo."),
  phone: optionalText(20, "El teléfono es muy largo."),
  notes: optionalText(500, "Las notas son muy largas."),
});
