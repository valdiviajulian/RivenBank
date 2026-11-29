import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Logo from "@/components/ui/Logo";
import CardApplicationCard from "@/src/features/card-applications/components/CardApplicationCard";
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <Link href="/" className="brand" aria-label="Riven, inicio">
          <Logo />
        </Link>
        <div data-reveal>
          <span className="eyebrow" style={{ color: "#c0cfbf" }}>
            A TU RITMO, CON RIVEN
          </span>
          <h2>
            Todo empieza
            <br />
            con un siguiente paso.
          </h2>
          <p>
            Tu cuenta, tus opciones y un espacio pensado para que todo sea más
            claro.
          </p>
          <div className="auth-aside-card">
            <CardApplicationCard />
          </div>
        </div>
        <small>
          <ShieldCheck size={20} aria-hidden="true" /> Tu acceso es personal.
          Cuida tus datos.
        </small>
      </aside>
      <main id="main-content" tabIndex={-1} className="auth-main">
        <div className="auth-content">
          <Link
            href="/"
            className="brand auth-mobile-brand"
            aria-label="Riven, inicio"
          >
            <Logo />
          </Link>
          {children}
        </div>
      </main>
    </div>
  );
}
