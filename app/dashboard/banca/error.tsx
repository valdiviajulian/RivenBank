"use client";
import { RefreshCw } from "lucide-react";
export default function BankingError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="surface empty-state">
      <h1 className="section-title">No pudimos cargar tu banca.</h1>
      <p className="text-muted">Intenta nuevamente en unos momentos.</p>
      <button onClick={retry} className="button">
        <RefreshCw aria-hidden="true" />
        Reintentar
      </button>
    </div>
  );
}
