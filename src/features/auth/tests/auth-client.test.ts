import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import type { ClientSession } from "../../../lib/auth-client";
import type { UserRole } from "../constants/roles";
import { getAuthState } from "../utils/auth-state";

let client: typeof import("../../../lib/auth-client");
let response: ClientSession | null = null;
let responseStatus = 200;
let networkError = false;
const requests: { url: URL; options?: RequestInit }[] = [];
const redirects: string[] = [];
const originalFetch = globalThis.fetch;
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");

function sessionFor(role: UserRole): ClientSession {
  const now = new Date("2026-11-24T12:00:00Z");
  return {
    user: { id: "test-user", name: "Prueba", email: "client@example.invalid", role,
      emailVerified: true, image: null, createdAt: now, updatedAt: now },
    session: { id: "test-session", userId: "test-user", token: "test-only-token",
      expiresAt: new Date("2026-11-25T12:00:00Z"), createdAt: now, updatedAt: now,
      ipAddress: null, userAgent: null },
  };
}

before(async () => {
  // Better Auth captures fetch when the client is created. Stub before import
  // so the real helpers run against a simulated HTTP endpoint, without a DB.
  globalThis.fetch = async (input, options) => {
    const address = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    requests.push({ url: new URL(address, "http://localhost:3000"), options });
    if (networkError) throw new TypeError("Simulated offline request");
    return Response.json(responseStatus === 200 ? response : { message: "Simulated endpoint failure" }, { status: responseStatus });
  };
  client = await import("../../../lib/auth-client");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { replace: (path: string) => { redirects.push(path); } } },
  });
});

beforeEach(() => {
  response = null;
  responseStatus = 200;
  networkError = false;
  requests.length = 0;
  redirects.length = 0;
});

after(() => {
  globalThis.fetch = originalFetch;
  if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
  else Reflect.deleteProperty(globalThis, "window");
});

test("consulta una sesión fresca con cookies y mantiene sus tipos", async () => {
  response = sessionFor("support");
  assert.deepEqual(await client.getClientSession(), response);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url.pathname, "/api/auth/get-session");
  assert.equal(requests[0].url.searchParams.get("disableCookieCache"), "true");
  assert.equal(requests[0].options?.cache, "no-store");
  assert.equal(requests[0].options?.credentials, "include");
});

test("requireAuth distingue entre una sesión presente y una ausente", async () => {
  assert.deepEqual(await client.requireAuth(), { session: null, user: null, isAuth: false });
  response = sessionFor("user");
  assert.deepEqual(await client.requireAuth(), { session: response, user: response.user, isAuth: true });
});

test("requireClientAuth devuelve sesión y usuario con el mismo contrato que el servidor", async () => {
  assert.deepEqual(await client.requireClientAuth(), getAuthState(null));
  response = sessionFor("support");
  const result = await client.requireClientAuth();
  assert.deepEqual(result, getAuthState(response));
  assert.equal(result.user?.role, "support");
  assert.equal(client.requireAuth, client.requireClientAuth);
});

test("el estado compartido oculta sesiones en caché mientras carga o si falla la verificación", () => {
  const cachedSession = sessionFor("admin");
  const unavailable = { session: null, user: null, isAuth: false };
  assert.deepEqual(getAuthState(cachedSession, { isPending: true }), unavailable);
  assert.deepEqual(getAuthState(cachedSession, { error: new Error("offline") }), unavailable);
  assert.deepEqual(getAuthState(null), unavailable);
  const verified = getAuthState(cachedSession, { isPending: false, error: null });
  assert.equal(verified.isAuth, true);
  assert.equal(verified.user?.id, cachedSession.user.id);
});

test("requireRole exige autenticación y un rol permitido explícitamente", async () => {
  await assert.rejects(client.requireRole(["admin"]), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 401);
  response = sessionFor("support");
  await assert.rejects(client.requireRole(["admin"]), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 403);
  assert.deepEqual(await client.requireRole(["support", "admin"]), response);
  response = sessionFor("admin");
  await assert.rejects(client.requireRole([]), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 403);
});

test("requireDashboardRole conserva el panel propio y redirige accesos ajenos", async () => {
  response = sessionFor("support");
  assert.deepEqual(await client.requireDashboardRole("support"), response);
  assert.deepEqual(redirects, []);
  assert.equal(await client.requireDashboardRole("admin"), null);
  assert.deepEqual(redirects, ["/dashboard/soporte"]);
});

test("los guards de página redirigen al login cuando falta la sesión", async () => {
  assert.equal(await client.requireDashboardRole("user"), null);
  assert.equal(await client.requireBankingPage(), null);
  assert.deepEqual(redirects, ["/auth/login", "/auth/login"]);
});

test("requireBankingPage admite clientes, soporte y admin y redirige al analista", async () => {
  for (const role of ["user", "support", "admin"] as const) {
    response = sessionFor(role);
    assert.deepEqual(await client.requireBankingPage(), response);
  }
  assert.deepEqual(redirects, []);
  response = sessionFor("analyst");
  assert.equal(await client.requireBankingPage(), null);
  assert.deepEqual(redirects, ["/dashboard/analista"]);
});

test("un cambio de rol se consulta otra vez en cada llamada", async () => {
  response = sessionFor("admin");
  await client.requireRole(["admin"]);
  response = sessionFor("user");
  await assert.rejects(client.requireRole(["admin"]), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 403);
  assert.equal(requests.length, 2);
});

test("los fallos de red o servidor no se confunden con un cierre de sesión", async () => {
  responseStatus = 500;
  await assert.rejects(client.requireAuth(), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 500);
  await assert.rejects(client.requireClientAuth(), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 500);
  await assert.rejects(client.requireBankingPage(), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 500);
  responseStatus = 200;
  networkError = true;
  await assert.rejects(client.getClientSession(), (error: unknown) => error instanceof client.AuthClientError && error.statusCode === 503);
  assert.deepEqual(redirects, []);
});

test("una respuesta HTTP 401 se interpreta como sesión ausente", async () => {
  responseStatus = 401;
  assert.equal(await client.getClientSession(), null);
  assert.equal(await client.requireBankingPage(), null);
  assert.deepEqual(redirects, ["/auth/login"]);
});
