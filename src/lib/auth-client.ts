"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";
import { hasRole, type UserRole } from "../features/auth/constants/roles";
import {
  canUsePersonalBanking,
  getDashboardPath,
} from "../features/auth/constants/dashboard";
import { getAuthState } from "../features/auth/utils/auth-state";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
  fetchOptions: { cache: "no-store" },
});

export const { signOut, useSession } = authClient;
export type ClientSession = typeof authClient.$Infer.Session;

export class AuthClientError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AuthClientError";
  }
}

export async function getClientSession(): Promise<ClientSession | null> {
  try {
    const { data, error } = await authClient.getSession({
      query: { disableCookieCache: true },
      fetchOptions: { cache: "no-store", credentials: "include" },
    });

    if (error?.status === 401) return null;
    if (error) {
      throw new AuthClientError(
        error.status || 503,
        "No se pudo comprobar la sesión. Intenta nuevamente.",
      );
    }
    return data ?? null;
  } catch (error) {
    if (error instanceof AuthClientError) throw error;
    throw new AuthClientError(
      503,
      "No se pudo comprobar la sesión. Intenta nuevamente.",
    );
  }
}

// Use in event handlers or effects; this always requests a fresh session.
export async function requireClientAuth() {
  const session = await getClientSession();
  return getAuthState(session);
}

// Compatibility for existing imports from auth-client.
export const requireAuth = requireClientAuth;

// Call at the top level of a Client Component, without await.
export function useClientAuth() {
  const state = useSession();
  return {
    ...getAuthState(state.data ?? null, state),
    isPending: state.isPending,
    isRefetching: state.isRefetching,
    error: state.error,
    refetch: state.refetch,
  };
}

export async function requireRole(allowedRoles: readonly UserRole[]) {
  const session = await getClientSession();
  if (!session) {
    throw new AuthClientError(401, "Debes iniciar sesión.");
  }
  if (!hasRole(session.user.role, allowedRoles)) {
    throw new AuthClientError(
      403,
      "No tienes permisos para realizar esta acción.",
    );
  }
  return session;
}

function redirectClient(path: ReturnType<typeof getDashboardPath>): null {
  if (typeof window === "undefined") {
    throw new AuthClientError(
      500,
      "Este método debe ejecutarse en el navegador.",
    );
  }
  window.location.replace(path);
  return null;
}

// These helpers are for effects/event handlers. A redirect returns null so the
// caller can stop rendering or performing work until navigation completes.
export async function requireDashboardRole(
  expectedRole: UserRole,
): Promise<ClientSession | null> {
  const session = await getClientSession();
  if (!session) return redirectClient("/auth/login");
  if (session.user.role !== expectedRole) {
    return redirectClient(getDashboardPath(session.user.role));
  }
  return session;
}

export async function requireBankingPage(): Promise<ClientSession | null> {
  const session = await getClientSession();
  if (!session) return redirectClient("/auth/login");
  if (!canUsePersonalBanking(session.user.role)) {
    return redirectClient(getDashboardPath(session.user.role));
  }
  return session;
}
