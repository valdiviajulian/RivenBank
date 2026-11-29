"use client";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
export default function PageError({ retry }: { retry: () => void }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-dvh flex items-center justify-center p-6"
    >
      <section className="surface empty-state w-full max-w-xl" role="alert">
        <span className="eyebrow">VOLVAMOS A INTENTARLO</span>
        <h1 className="page-title">Hubo un problema al cargar la página.</h1>
        <p className="text-muted">
          Puedes intentar de nuevo o volver al inicio.
        </p>
        <div className="flex flex-wrap gap-3 mt-2">
          <button type="button" onClick={retry} className="button">
            <RefreshCw aria-hidden="true" />
            Reintentar
          </button>
          <Link href="/" className="button button-secondary">
            Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}
