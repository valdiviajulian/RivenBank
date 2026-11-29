export type AuthResult<TSession extends { user: unknown }> =
  | { session: TSession; user: TSession["user"]; isAuth: true }
  | { session: null; user: null; isAuth: false };

// A cached session must not be exposed while authentication is pending or failed.
export function getAuthState<TSession extends { user: unknown }>(
  session: TSession | null,
  status: { isPending?: boolean; error?: unknown } = {},
): AuthResult<TSession> {
  if (!session || status.isPending || status.error) {
    return { session: null, user: null, isAuth: false };
  }
  return { session, user: session.user, isAuth: true };
}
