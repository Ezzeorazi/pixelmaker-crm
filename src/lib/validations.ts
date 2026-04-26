import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const signupSchema = z.object({
  fullName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  accountName: z.string().min(2, "El nombre de la empresa debe tener al menos 2 caracteres"),
});

export const contactSchema = z.object({
  full_name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  status: z.enum(["nuevo", "contactado", "calificado", "ganado", "perdido"]),
  source: z.string().optional(),
  notes: z.string().optional(),
  assigned_to: z.string().uuid().optional().or(z.literal("")),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type ContactFormValues = z.infer<typeof contactSchema>;
