import LoginForm from "@/src/features/auth/components/LoginForm";
import { generatePageTitle } from "@/src/shared/utils/metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "@/src/lib/auth-server";
import { getDashboardPath } from "@/src/features/auth/constants/dashboard";
import { redirect } from "next/navigation";
export const metadata: Metadata = {
  title: generatePageTitle("Iniciar sesión"),
};
export default async function LoginPage() {
  const session = await getServerSession();
  if (session) redirect(getDashboardPath(session.user.role));
  return (
    <div data-reveal>
      <span className="eyebrow">BIENVENIDO A RIVEN</span>
      <h1 className="page-title">Qué gusto verte de nuevo.</h1>
      <p className="page-description">
        Ingresa tus datos para acceder a tu cuenta.
      </p>
      <LoginForm />
      <nav className="auth-footer" aria-label="Ayuda de acceso">
        <Link href="/auth/create-account">Crear una cuenta</Link>
        <Link href="/auth/forgot-password">Olvidé mi contraseña</Link>
      </nav>
    </div>
  );
}
