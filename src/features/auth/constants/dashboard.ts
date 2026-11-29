import { hasRole, type UserRole } from "./roles";

export const DASHBOARD_PATHS = {
  user: "/dashboard/cliente",
  support: "/dashboard/soporte",
  analyst: "/dashboard/analista",
  admin: "/dashboard/admin",
} as const satisfies Record<UserRole, string>;

export const DASHBOARD_TITLES: Record<UserRole, string> = {
  user: "Mi cuenta",
  support: "Panel de soporte",
  analyst: "Panel de análisis",
  admin: "Panel de administración",
};

export const BANKING_ROLES = ["user", "support", "admin"] as const satisfies readonly UserRole[];

export function canUsePersonalBanking(role: unknown): boolean {
  return hasRole(role, BANKING_ROLES);
}

export function getDashboardPath(role: unknown) {
  if (role === "user" || role === "support" || role === "analyst" || role === "admin") {
    return DASHBOARD_PATHS[role];
  }
  return "/auth/login";
}

export function getDashboardLinks(role: UserRole) {
  const home = { name: DASHBOARD_TITLES[role], href: DASHBOARD_PATHS[role] };
  return canUsePersonalBanking(role)
    ? [home, { name: "Mi banca", href: "/dashboard/banca" as const }]
    : [home];
}
