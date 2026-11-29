"use client";
import Link from "next/link";
import type { Route } from "next";
import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { House, Wallet, LayoutGrid, CreditCard } from "lucide-react";
import {
  getDashboardLinks,
  canUsePersonalBanking,
} from "@/src/features/auth/constants/dashboard";
import type { UserRole } from "@/src/features/auth/constants/roles";
export default function DashboardNavigation({
  role,
  onNavigate,
}: {
  role: UserRole;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const links: { name: string; href: Route; icon: LucideIcon }[] =
    getDashboardLinks(role).map((item) => ({
      ...item,
      name:
        item.href === "/dashboard/banca"
          ? "Mi banca"
          : canUsePersonalBanking(role)
            ? "Resumen"
            : item.name,
      icon: item.href === "/dashboard/banca" ? Wallet : House,
    }));
  if (role === "admin")
    links.push(
      {
        name: "Administración",
        href: "/dashboard/admin/panel",
        icon: LayoutGrid,
      },
      {
        name: "Productos de tarjeta",
        href: "/dashboard/admin/card-products",
        icon: CreditCard,
      },
    );
  return (
    <nav aria-label="Navegación de tu espacio">
      <p className="sidebar-label">TU ESPACIO</p>
      <ul className="dashboard-nav">
        {links.map(({ name, href, icon: Icon }) => {
          const active =
            pathname === href ||
            (href === "/dashboard/admin/card-products" &&
              pathname.startsWith(href + "/"));
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                className="nav-link"
                aria-current={active ? "page" : undefined}
              >
                <Icon aria-hidden="true" />
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
