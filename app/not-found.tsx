import Link from "next/link";
import { ArrowLeft, MapPinOff } from "lucide-react";
export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-dvh flex items-center justify-center p-6"
    >
      <section className="surface empty-state w-full max-w-xl" data-reveal>
        <span className="icon-tile">
          <MapPinOff aria-hidden="true" />
        </span>
        <span className="eyebrow">PÁGINA NO ENCONTRADA</span>
        <h1 className="page-title">Parece que este camino cambió.</h1>
        <p className="text-muted">
          El enlace no está disponible o la página ya no existe. Puedes volver
          al inicio para continuar.
        </p>
        <Link href="/" className="button mt-2">
          <ArrowLeft aria-hidden="true" />
          Volver al inicio
        </Link>
      </section>
    </main>
  );
}
