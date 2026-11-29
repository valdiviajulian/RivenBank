import { auth } from "@/src/lib/auth";
import {
  ForgotPasswordInput,
  SetPasswordInput,
  SignInInput,
  SignUpInput,
} from "../schemas/authSchema";
import { authRepository, IAuthRepository } from "./AuthRepository";
import { headers } from "next/headers";
import { APIError } from "better-auth";
import type { AuthActionResult } from "../types";

class AuthService {
  constructor(private authRepository: IAuthRepository) {}

  async register(credentials: SignUpInput): Promise<AuthActionResult> {
    const { name, email, password, phoneNumber, curp, address } = credentials;

    try {
      const body = {
        name,
        email,
        password,
        phoneNumber,
        curp,
        address,
        callbackURL: "/dashboard",
      } satisfies NonNullable<
        Parameters<typeof auth.api.signUpEmail>[0]
      >["body"];

      const incomingHeaders = await headers();
      const requestHeaders = new Headers({
        "content-type": "application/json",
      });
      const forwardedHeaders = [
        "origin",
        "referer",
        "cookie",
        "user-agent",
        "sec-fetch-site",
        "sec-fetch-mode",
        "sec-fetch-dest",
        ...(process.env.AUTH_TRUSTED_IP_HEADER
          ? [process.env.AUTH_TRUSTED_IP_HEADER]
          : []),
      ];

      for (const header of forwardedHeaders) {
        const value = incomingHeaders.get(header);
        if (value) requestHeaders.set(header, value);
      }

      const context = await auth.$context;
      // auth.api calls bypass Better Auth's HTTP rate limiter. Dispatch through
      // the handler so actions and direct signups share the same protection.
      const response = await auth.handler(
        new Request(`${context.baseURL}/sign-up/email`, {
          method: "POST",
          headers: requestHeaders,
          body: JSON.stringify(body),
        }),
      );

      if (response.status === 429) {
        return {
          error:
            "Demasiados intentos de registro. Espera un minuto e intenta nuevamente.",
          success: "",
        };
      }

      if (!response.ok) {
        return {
          error:
            "No se pudo completar el registro. Revisa tus datos e intenta nuevamente.",
          success: "",
        };
      }

      // Same response for new and existing accounts to avoid email enumeration.
      return {
        error: "",
        success:
          "Registro recibido. Ya puedes intentar iniciar sesión con tu correo y contraseña.",
      };
    } catch {
      return {
        error:
          "No se pudo completar el registro. Intenta nuevamente más tarde.",
        success: "",
      };
    }
  }

  async login(credentials: SignInInput) {
    const { email, password } = credentials;

    const user = await this.authRepository.userExist(email);

    if (!user) {
      return {
        error: "No hay una cuenta registrada con este email",
        success: "",
      };
    }

    try {
      await auth.api.signInEmail({
        body: {
          email,
          password,
          callbackURL: "/dashboard",
        },
        headers: await headers(),
      });

      return {
        error: "",
        success: "Sesion Iniciada Correctamente",
      };
    } catch (error) {
      if (error instanceof APIError) {
        const messages: Record<number, string> = {
          401: "Email o Contraseña Incorrecta",
          403: "No se pudo autorizar el inicio de sesión. Actualiza la página e intenta nuevamente.",
        };

        const errorMessage = messages[error.statusCode];

        if (errorMessage) {
          return {
            error: errorMessage,
            success: "",
          };
        }
      }
    }

    return {
      error: "No se pudo completar la solicitud. Intenta nuevamente.",
      success: "",
    };
  }

  async requestPasswordReset(input: ForgotPasswordInput) {
    const { email } = input;

    const user = await this.authRepository.userExist(email);

    if (!user) {
      return {
        error: "No existe una cuenta con este email",
        success: "",
      };
    }

    await auth.api.requestPasswordReset({
      body: {
        email,
        redirectTo: "/auth/reset-password",
      },
    });

    return {
      error: "",
      success: "Hemos enviado un email con las instrucciones.",
    };
  }

  async confirmPasswordReset(input: SetPasswordInput, token: string) {
    const { newPassword } = input;

    try {
      await auth.api.resetPassword({
        body: {
          newPassword,
          token,
        },
      });

      return {
        error: "",
        success: "Contraseña reestablecida correctamente",
      };
    } catch (error) {
      if (error instanceof APIError) {
        return {
          error: "Token no valido o expirado",
          success: "",
        };
      }
    }

    return {
      success: "",
      error: "No se pudo restablecer la contraseña.",
    };
  }
}

export const authService = new AuthService(authRepository);
