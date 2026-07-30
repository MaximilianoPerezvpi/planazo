import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "El nombre tiene que tener al menos 2 caracteres.")
    .max(60, "El nombre es demasiado largo."),
  bio: z
    .string()
    .trim()
    .max(280, "Máximo 280 caracteres.")
    .optional()
    .or(z.literal("")),
  avatarUrl: z
    .string()
    .url("Tiene que ser una URL válida.")
    .optional()
    .or(z.literal("")),
});

export type ProfileInput = z.infer<typeof profileSchema>;
