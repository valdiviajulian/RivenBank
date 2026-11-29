import { headers } from "next/headers";
import { auth } from "./auth";
import { APIError } from "better-auth/api";
import { hasRole, type UserRole } from "../features/auth/constants/roles";
import {
  canUsePersonalBanking,
  getDashboardPath,
} from "../features/auth/constants/dashboard";
import { redirect } from "next/navigation";
import { getAuthState } from "../features/auth/utils/auth-state";

export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
    // Authorization must use the current database role, including demotions.
    query: { disableCookieCache: true },
  });

  return session;
}

export async function requireDashboardRole(expectedRole: UserRole) {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");
  if (session.user.role !== expectedRole) {
    redirect(getDashboardPath(session.user.role));
  }
  return session;
}

export async function requireBankingPage() {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");
  if (!canUsePersonalBanking(session.user.role)) {
    redirect(getDashboardPath(session.user.role));
  }
  return session;
}

export async function requireAuth() {
  const session = await getServerSession();
  return getAuthState(session);
}

export async function requireRole(allowedRoles: readonly UserRole[]) {
  const session = await getServerSession();

  if (!session) {
    throw new APIError("UNAUTHORIZED", { message: "Debes iniciar sesión." });
  }

  if (!hasRole(session.user.role, allowedRoles)) {
    throw new APIError("FORBIDDEN", {
      message: "No tienes permisos para realizar esta acción.",
    });
  }

  return session;
}
