import type { Metadata } from "next";
import { generatePageTitle } from "@/src/shared/utils/metadata";
import RegisterForm from "@/src/features/auth/components/RegisterForm";
import Link from "next/link";
export const metadata: Metadata = { title: generatePageTitle("Crear cuenta") };
export default function RegisterPage() {
  return (
    <div data-reveal>
      <span className="eyebrow">TU SIGUIENTE PASO</span>
      <h1 className="page-title">Hagamos espacio para ti.</h1>
      <p className="page-description">
        Completa tus datos para crear tu cuenta en Riven.
      </p>
      <RegisterForm />
      <nav className="auth-footer" aria-label="Opciones de acceso">
        <span className="text-muted self-center">¿Ya tienes una cuenta?</span>
        <Link href="/auth/login">Iniciar sesión</Link>
      </nav>
    </div>
  );
}
