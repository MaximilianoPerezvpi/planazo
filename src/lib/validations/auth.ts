import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Ingresá un email válido."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "El nombre tiene que tener al menos 2 caracteres.")
    .max(60, "El nombre es demasiado largo."),
  email: z.string().email("Ingresá un email válido."),
  password: z
    .string()
    .min(8, "La contraseña tiene que tener al menos 8 caracteres.")
    .max(72, "La contraseña es demasiado larga."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
