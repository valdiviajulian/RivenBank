"use client";
import { RefreshCw } from "lucide-react";
export default function AdminPanelError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="surface empty-state">
      <h1 className="section-title">No pudimos cargar el panel.</h1>
      <p className="text-muted">Intenta de nuevo en unos momentos.</p>
      <button type="button" onClick={retry} className="button">
        <RefreshCw aria-hidden="true" />
        Reintentar
      </button>
    </div>
  );
}
