"use client";
import { useClientAuth } from "@/src/lib/auth-client";
export default function DashboardHeading() {
  const { user } = useClientAuth();
  return (
    <header className="page-header" data-reveal>
      <div>
        <span className="eyebrow">TU ESPACIO PERSONAL</span>
        <h1 className="page-title">
          Hola, {user?.name?.split(" ")[0] || "de nuevo"}.
        </h1>
        <p className="page-description">
          Todo lo que necesitas, en un solo lugar.
        </p>
      </div>
    </header>
  );
}
