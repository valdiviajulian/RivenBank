export const USER_ROLES = ["user", "support", "analyst", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const DEFAULT_USER_ROLE: UserRole = "user";

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  user: "Cliente",
  support: "Soporte",
  analyst: "Analista",
  admin: "Administrador",
};

export function hasRole(role: unknown, allowedRoles: readonly UserRole[]): boolean {
  return (
    typeof role === "string" &&
    USER_ROLES.some((validRole) => validRole === role) &&
    allowedRoles.some((allowedRole) => allowedRole === role)
  );
}
