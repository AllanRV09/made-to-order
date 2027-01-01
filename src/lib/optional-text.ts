import { z } from "zod";

// Empty optional fields are saved as null, not as ""
export const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);
