import { emailConfig } from "../config/config";
import {
  renderPasswordResetEmail,
  renderPasswordResetEmailText,
} from "../templates/PasswordResetEmai";
import {
  renderVerificationEmail,
  renderVerificationEmailText,
} from "../templates/VerificationEmail";
import {
  PasswordResetEmailData,
  VerificationEmailData,
} from "../types/email.types";

import { EmailService } from "./EmailService";

export class AuthEmailService {
  static async sendVerificationEmail(
    data: VerificationEmailData,
  ): Promise<void> {
    await EmailService.send({
      from: emailConfig.from.verification,
      to: data.email,
      subject: "la aplicación - Confirma tu Cuenta en la aplicación",
      text: renderVerificationEmailText(data),
      html: renderVerificationEmail(data),
    });
  }

  static async sendPasswordResetToken(
    data: PasswordResetEmailData,
  ): Promise<void> {
    await EmailService.send({
      from: emailConfig.from.passwordReset,
      to: data.email,
      subject: "la aplicación - Reestablece tu contraseña",
      text: renderPasswordResetEmailText(data),
      html: renderPasswordResetEmail(data),
    });
  }
}
