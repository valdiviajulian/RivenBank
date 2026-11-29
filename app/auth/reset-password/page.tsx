import { Suspense } from "react";
import SetPasswordForm from "@/src/features/auth/components/SetPasswordForm";
import { generatePageTitle } from "@/src/shared/utils/metadata";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: generatePageTitle("Nueva contraseña"),
};
export default function ResetPasswordPage() {
  return (
    <div data-reveal>
      <span className="eyebrow">UN ACCESO RENOVADO</span>
      <h1 className="page-title">Elige tu nueva contraseña.</h1>
      <p className="page-description">
        Usa al menos 8 caracteres y una contraseña que no utilices en otro
        lugar.
      </p>
      <Suspense
        fallback={
          <p role="status" className="loading-state">
            Cargando formulario…
          </p>
        }
      >
        <SetPasswordForm />
      </Suspense>
      <nav className="auth-footer" aria-label="Opciones de acceso">
        <Link href="/auth/login">Volver a iniciar sesión</Link>
      </nav>
    </div>
  );
}
