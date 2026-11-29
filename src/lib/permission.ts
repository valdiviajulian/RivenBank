export const PERMISSIONS = {
  cliente: [],
  soporte: [],
  analista: ["cardApplications.review"],
  admin: [
    "cardProducts.create",
    "cardProducts.update",
    "cardProducts.deactivate",
    "cardApplications.review",
  ],
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS][number];

export function hasPermission(role: string, permission: string) {
  const list = PERMISSIONS[role as keyof typeof PERMISSIONS] ?? [];
  return list.includes("*" as never) || list.includes(permission as never);
}
