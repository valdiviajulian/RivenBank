"use client";
import { useClientAuth } from "@/src/lib/auth-client";
import {
  canUsePersonalBanking,
  getDashboardPath,
} from "@/src/features/auth/constants/dashboard";
import type { UserRole } from "@/src/features/auth/constants/roles";
import { useRef, useState } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Info,
  ReceiptText,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";
import CardApplicationFlow from "@/src/features/card-applications/components/CardApplicationFlow";
import PendingAdvice from "../ui/Advices/PendingAdvice";
import SessionError from "../ui/Advices/SessionError";
import DashboardHeading from "./DashboardHeading";
gsap.registerPlugin(useGSAP);
export default function RoleDashboard({ role }: { role: UserRole }) {
  const { session, user, isPending, error } = useClientAuth();
  const [visible, setVisible] = useState(true);
  const [action, setAction] = useState<"send" | "request" | null>(null);
  const balance = useRef<HTMLParagraphElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (
        !balance.current ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      gsap.fromTo(
        balance.current,
        { opacity: 0.25, y: 5 },
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
      );
    },
    { dependencies: [visible], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      if (
        !notice.current ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      gsap.fromTo(
        notice.current,
        { opacity: 0, y: -6 },
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
      );
    },
    { dependencies: [action], revertOnUpdate: true },
  );
  if (isPending) return <PendingAdvice message="Preparando tu espacio…" />;
  if (error) return <SessionError />;
  if (!session) redirect("/auth/login");
  if (user.role !== role) redirect(getDashboardPath(user.role));
  if (!canUsePersonalBanking(user.role))
    return (
      <>
        <header className="page-header" data-reveal>
          <div>
            <span className="eyebrow">PANEL DE ANÁLISIS</span>
            <h1 className="page-title">Hola, {user.name.split(" ")[0]}.</h1>
            <p className="page-description">
              Este es tu espacio para la revisión de solicitudes.
            </p>
          </div>
        </header>
        <section className="surface empty-state" data-reveal>
          <span className="icon-tile">
            <ClipboardList aria-hidden="true" />
          </span>
          <h2 className="section-title">
            La revisión de solicitudes estará aquí.
          </h2>
          <p className="text-muted max-w-lg">
            La bandeja de análisis aún no está disponible. Cuando se habilite,
            podrás consultar las solicitudes y sus requisitos desde este
            espacio.
          </p>
          <span className="badge badge-neutral">Próximamente</span>
        </section>
      </>
    );
  return (
    <>
      <DashboardHeading />
      <div className="overview-grid">
        <section
          className="balance-card"
          data-reveal
          aria-label="Resumen de cuenta de demostración"
        >
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="balance-label">Saldo total de ejemplo</p>
              <button
                type="button"
                className="flex items-center gap-2 min-h-11 text-sm text-[#dde8d5]"
                onClick={() => setVisible(!visible)}
                aria-pressed={!visible}
              >
                {visible ? (
                  <EyeOff size={20} aria-hidden="true" />
                ) : (
                  <Eye size={20} aria-hidden="true" />
                )}
                {visible ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            <p ref={balance} className="balance-value" aria-live="polite">
              {visible ? "$7,854.43" : "••••••"}
              <span>MXN</span>
            </p>
            <span className="badge">Cuenta de demostración</span>
          </div>
          <div className="balance-meta">
            <span>Este saldo es ilustrativo.</span>
            <ShieldCheck size={20} aria-hidden="true" />
          </div>
        </section>
        <div data-reveal>
          <CardApplicationFlow userName={user.name} />
        </div>
      </div>
      <div className="account-actions" data-reveal>
        <button
          className="button button-secondary"
          type="button"
          aria-expanded={action === "send"}
          onClick={() => setAction(action === "send" ? null : "send")}
        >
          <ArrowUpRight aria-hidden="true" />
          Enviar dinero
        </button>
        <button
          className="button button-secondary"
          type="button"
          aria-expanded={action === "request"}
          onClick={() => setAction(action === "request" ? null : "request")}
        >
          <ArrowDownLeft aria-hidden="true" />
          Solicitar dinero
        </button>
        <Link className="button button-ghost" href="/dashboard/banca">
          Ver mi banca <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
      {action && (
        <div ref={notice} className="notice" role="status">
          <Info aria-hidden="true" />
          <p>
            <strong>
              {action === "send" ? "Enviar dinero" : "Solicitar dinero"}
            </strong>
            <br />
            Esta función estará disponible cuando se conecten las operaciones
            bancarias. Por ahora puedes explorar las tarjetas disponibles.
          </p>
        </div>
      )}
      <div className="overview-lower">
        <section className="surface" data-reveal>
          <header className="section-heading">
            <div>
              <h2 className="section-title">Tu actividad</h2>
              <p>Un lugar para tus próximos movimientos.</p>
            </div>
            <ReceiptText size={20} className="text-muted" aria-hidden="true" />
          </header>
          <div className="empty-state">
            <span className="icon-tile">
              <ReceiptText aria-hidden="true" />
            </span>
            <h3 className="font-semibold">
              Aún no hay movimientos para mostrar
            </h3>
            <p className="text-muted text-sm max-w-md">
              El historial de operaciones aparecerá aquí cuando esté disponible.
              Este panel usa un saldo de demostración.
            </p>
          </div>
        </section>
        <section className="surface" data-reveal>
          <header className="section-heading">
            <div>
              <h2 className="section-title">Empieza por aquí</h2>
              <p>Tu próxima tarjeta, paso a paso.</p>
            </div>
          </header>
          <ol className="guide-list">
            {[
              {
                title: "Conoce tus opciones",
                text: "Abre el catálogo y elige una tarjeta.",
              },
              {
                title: "Revisa las condiciones",
                text: "Consulta costos, beneficios y requisitos.",
              },
              {
                title: "Confirma tu selección",
                text: "Revisa que todo sea correcto antes de continuar.",
              },
            ].map((item, index) => (
              <li key={item.title} className="guide-item">
                <span className="guide-number">{index + 1}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
