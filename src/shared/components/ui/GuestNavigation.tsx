import Link from "next/link";
export default function GuestNavigation() {
  return (
    <nav className="site-nav" aria-label="Navegación principal">
      <Link href="/#como-funciona" className="nav-about">
        Conoce Riven
      </Link>
      <Link className="button button-secondary" href="/auth/login">
        Iniciar sesión
      </Link>
    </nav>
  );
}
