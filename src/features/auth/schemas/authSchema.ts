import { z } from "zod";
import { RegistrationProfileSchema } from "./registrationSchema";

export const BaseAuthSchema = z.object({
  name: z.string().trim().min(1, { error: "El Nombre es Obligatorio" }).max(100),
  email: z.email({ error: "Email no Valido" }).max(254),
  password: z
    .string()
    .min(8, { error: "La Contraseña debe tener al menos 8 caracteres" })
    .max(128, { error: "La Contraseña no puede exceder 128 caracteres" }),
  passwordConfirmation: z
    .string()
    .min(1, { error: "La Contraseña de Confirmacion es Obligatoria" })
    .max(128),
  newPassword: z
    .string()
    .min(8, { error: "La Contraseña debe tener al menos 8 caracteres" })
    .max(128, { error: "La Contraseña no puede exceder 128 caracteres" }),
});

export const SignInSchema = BaseAuthSchema.pick({
  email: true,
}).extend({
  password: z
    .string()
    .min(1, { error: "La Contraseña no puede ir vacia." })
    .max(128),
});

// Shared with Better Auth: direct API calls must follow the same rules.
export const SignUpCredentialsSchema = BaseAuthSchema.pick({
  name: true,
  email: true,
  password: true,
}).extend(RegistrationProfileSchema.shape);

export const SignUpSchema = SignUpCredentialsSchema.extend({
  passwordConfirmation: BaseAuthSchema.shape.passwordConfirmation,
}).refine((data) => data.password === data.passwordConfirmation, {
  error: "Las Contraseñas No Coinciden",
  path: ["passwordConfirmation"],
});

export const ForgotPasswordSchema = BaseAuthSchema.pick({
  email: true,
});

export const SetPasswordSchema = BaseAuthSchema.pick({
  newPassword: true,
  passwordConfirmation: true,
}).refine((data) => data.newPassword === data.passwordConfirmation, {
  error: "Las Contraseñas no Coinciden",
  path: ["passwordConfirmation"],
});

export const CheckPasswordSchema = z.object({
  password: z.string().min(1, { error: "La Contraseña no puede ir vacia" }),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignInInput = z.infer<typeof SignInSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type SetPasswordInput = z.infer<typeof SetPasswordSchema>;
export type checkPasswordInput = z.infer<typeof CheckPasswordSchema>;
