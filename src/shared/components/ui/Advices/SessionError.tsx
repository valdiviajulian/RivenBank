"use client";
import { RefreshCw, CircleAlert } from "lucide-react";
export default function SessionError() {
  return (
    <div role="alert" className="surface empty-state">
      <span className="icon-tile">
        <CircleAlert aria-hidden="true" />
      </span>
      <h1 className="section-title">No pudimos comprobar tu sesión.</h1>
      <p className="text-muted">Recarga la página para intentarlo de nuevo.</p>
      <button onClick={() => window.location.reload()} className="button">
        <RefreshCw aria-hidden="true" />
        Recargar página
      </button>
    </div>
  );
}
