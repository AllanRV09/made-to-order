import { z } from "zod";

// Empty optional fields are saved as null, not as ""
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escribí el nombre del cliente.")
    .max(100, "El nombre es muy largo."),
  phone: optionalText(20, "El teléfono es muy largo."),
  notes: optionalText(500, "Las notas son muy largas."),
});
