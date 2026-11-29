"use client";
import { RefreshCw, CircleAlert } from "lucide-react";
export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <section className="surface empty-state" role="alert">
      <span className="icon-tile">
        <CircleAlert aria-hidden="true" />
      </span>
      <h1 className="section-title">No pudimos cargar esta información.</h1>
      <p className="text-muted">Intenta de nuevo en unos momentos.</p>
      <button type="button" onClick={retry} className="button">
        <RefreshCw aria-hidden="true" />
        Reintentar
      </button>
    </section>
  );
}
