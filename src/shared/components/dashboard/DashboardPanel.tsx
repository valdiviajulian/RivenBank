"use client";
import { useState, useRef } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import Link from "next/link";
import { Menu, X, ShieldCheck } from "lucide-react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Logo from "../ui/Logo";
import UserMenu from "./UserMenu";
import DashboardNavigation from "./DashboardNavigation";
import type { UserRole } from "@/src/features/auth/constants/roles";
import {
  DASHBOARD_TITLES,
  canUsePersonalBanking,
} from "@/src/features/auth/constants/dashboard";
gsap.registerPlugin(useGSAP);
function SidebarNote() {
  return (
    <div className="sidebar-bottom">
      <div>
        <strong>Un espacio para ti.</strong>
        <p>Tu cuenta y tus opciones, siempre a la mano.</p>
      </div>
      <p className="flex items-center gap-2">
        <ShieldCheck size={16} aria-hidden="true" /> Riven · Banca personal
      </p>
    </div>
  );
}
export default function DashboardPanel({ role }: { role: UserRole }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useGSAP(
    () => {
      if (!sidebarOpen || !panel.current) return;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      gsap.fromTo(
        panel.current,
        { x: reduced ? 0 : -40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: reduced ? 0 : 0.4,
          ease: "power3.out",
          clearProps: "opacity,transform",
        },
      );
    },
    { dependencies: [sidebarOpen], revertOnUpdate: true },
  );
  const title = pathname.includes("card-products")
    ? "Productos de tarjeta"
    : pathname.includes("card-applications")
      ? "Solicitudes de tarjeta"
      : pathname.includes("/panel")
        ? "Administración"
        : pathname === "/dashboard/banca"
          ? "Mi banca"
          : canUsePersonalBanking(role)
            ? "Resumen"
            : DASHBOARD_TITLES[role];
  return (
    <>
      <Dialog
        open={sidebarOpen}
        onClose={setSidebarOpen}
        className="fixed inset-0 z-50"
      >
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-[var(--overlay)] backdrop-blur-sm transition-opacity duration-200 data-closed:opacity-0"
        />
        <div className="fixed inset-0 flex">
          <DialogPanel
            ref={panel}
            transition
            className="flex w-[min(320px,90vw)] flex-col bg-[var(--surface-raised)] transition-opacity duration-200 data-closed:opacity-0"
          >
            <div className="mobile-sidebar">
              <div className="flex items-center justify-between">
                <Link href="/" className="brand" aria-label="Riven, inicio">
                  <Logo />
                </Link>
                <button
                  className="button button-ghost"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Cerrar menú"
                >
                  <X aria-hidden="true" />
                </button>
              </div>
              <DialogTitle className="sr-only">Navegación de Riven</DialogTitle>
              <DashboardNavigation
                role={role}
                onNavigate={() => setSidebarOpen(false)}
              />
              <SidebarNote />
            </div>
          </DialogPanel>
        </div>
      </Dialog>
      <aside className="dashboard-sidebar">
        <Link href="/" className="brand" aria-label="Riven, inicio">
          <Logo />
        </Link>
        <DashboardNavigation role={role} />
        <SidebarNote />
      </aside>
      <header className="dashboard-topbar">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="mobile-menu-button"
          aria-haspopup="dialog"
          aria-expanded={sidebarOpen}
        >
          <Menu aria-hidden="true" /> Menú
        </button>
        <p className="breadcrumb">
          <span>Mi espacio /</span>
          {title}
        </p>
        <UserMenu />
      </header>
    </>
  );
}
