import ForgotPasswordForm from "@/src/features/auth/components/ForgotPasswordForm";
import { generatePageTitle } from "@/src/shared/utils/metadata";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: generatePageTitle("Recuperar acceso"),
};
export default function ForgotPasswordPage() {
  return (
    <div data-reveal>
      <span className="eyebrow">RECUPERA TU ACCESO</span>
      <h1 className="page-title">Volvamos a tu cuenta.</h1>
      <p className="page-description">
        Ingresa tu correo. Te enviaremos las instrucciones para cambiar tu
        contraseña.
      </p>
      <ForgotPasswordForm />
      <nav className="auth-footer" aria-label="Opciones de acceso">
        <Link href="/auth/login">Volver a iniciar sesión</Link>
        <Link href="/auth/create-account">Crear cuenta</Link>
      </nav>
    </div>
  );
}
