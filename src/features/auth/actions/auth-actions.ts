"use server";

import {
  ForgotPasswordInput,
  ForgotPasswordSchema,
  SetPasswordInput,
  SetPasswordSchema,
  SignInInput,
  SignInSchema,
  SignUpInput,
  SignUpSchema,
} from "../schemas/authSchema";
import { authService } from "../services/AuthService";
import type { AuthActionResult } from "../types";

export async function SignUpAction(input: SignUpInput): Promise<AuthActionResult> {
  const data = SignUpSchema.safeParse(input);

  if (!data.success) {
    return {
      error: "Revisa los datos de registro e intenta nuevamente.",
      success: "",
    };
  }

  const response = await authService.register(data.data);

  return response;
}

export async function SignInAction(input: SignInInput) {
  const data = SignInSchema.safeParse(input);

  if (!data.success) {
    return {
      error: "Hubo un error",
      success: "",
    };
  }

  const response = await authService.login(data.data);
  return response;
}

export async function forgotPasswordAction(input: ForgotPasswordInput) {
  const data = ForgotPasswordSchema.safeParse(input);

  if (!data.success) {
    return {
      error: "Hubo un error",
      success: "",
    };
  }

  const response = await authService.requestPasswordReset(data.data);
  return response;
}

export async function SetPasswordAction(
  input: SetPasswordInput,
  token: string,
) {
  const data = SetPasswordSchema.safeParse(input);
  if (!data.success) {
    return {
      error: "Hubo un error",
      success: "",
    };
  }

  const response = await authService.confirmPasswordReset(data.data, token);
  return response;
}
