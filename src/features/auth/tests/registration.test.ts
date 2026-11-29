import "dotenv/config";
import assert from "node:assert/strict";
import { test } from "node:test";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { auth } from "../../../lib/auth";
import { SignUpSchema } from "../schemas/authSchema";
import { hasRole, USER_ROLES } from "../constants/roles";
import {
  AddressSchema,
  CurpSchema,
  PhoneNumberSchema,
} from "../schemas/registrationSchema";

const credentials = {
  name: "Usuario de prueba",
  email: "registro@example.com",
  password: "  Contraseña de prueba 123  ",
  passwordConfirmation: "  Contraseña de prueba 123  ",
  phoneNumber: "55 1234 5678",
  curp: "GODE900101HDFRRN05",
  address: "Calle de prueba 123, Centro, Ciudad de México, 06000",
};

function createTestAuth() {
  const database: Record<string, Record<string, unknown>[]> = {
    user: [], account: [], session: [], verification: [], rateLimit: [],
  };
  const emails: string[] = [];
  const instance = betterAuth({
    ...auth.options,
    baseURL: "http://localhost:3000",
    secret: "a-test-only-secret-that-is-at-least-32-characters",
    database: memoryAdapter(database),
    plugins: [],
    logger: { disabled: true },
    emailVerification: {
      sendVerificationEmail: async ({ url }: { url: string }) => { emails.push(url); },
    },
  });

  const post = (path: string, body: unknown, extraHeaders = {}) =>
    instance.handler(new Request(`http://localhost:3000/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost:3000", ...extraHeaders },
      body: JSON.stringify(body),
    }));

  return { instance, database, emails, post };
}

function assertPrivateFieldsAbsent(user: Record<string, unknown>) {
  for (const field of ["phoneNumber", "curp", "address"]) {
    assert.equal(field in user, false, `${field} must not be returned`);
  }
}

test("normaliza celular y CURP sin modificar la contraseña", () => {
  const parsed = SignUpSchema.parse({ ...credentials, curp: credentials.curp.toLowerCase() });
  assert.equal(parsed.phoneNumber, "+525512345678");
  assert.equal(parsed.curp, credentials.curp);
  assert.equal(parsed.password, credentials.password);
  for (const phone of ["5512345678", "+52 (55) 1234 5678", "+52 (551) 234-5678"]) {
    assert.equal(PhoneNumberSchema.parse(phone), "+525512345678");
  }
});

test("rechaza campos ausentes, datos inválidos y contraseñas distintas", () => {
  for (const field of ["phoneNumber", "curp", "address"] as const) {
    assert.equal(SignUpSchema.safeParse({ ...credentials, [field]: undefined }).success, false);
    assert.equal(SignUpSchema.safeParse({ ...credentials, [field]: null }).success, false);
    assert.equal(SignUpSchema.safeParse({ ...credentials, [field]: "" }).success, false);
  }
  assert.equal(PhoneNumberSchema.safeParse("55abc12345678").success, false);
  assert.equal(PhoneNumberSchema.safeParse("+1 5551234567").success, false);
  assert.equal(PhoneNumberSchema.safeParse("+5512345678").success, false);
  assert.equal(CurpSchema.safeParse("GODE900231HDFRRN05").success, false);
  assert.equal(CurpSchema.safeParse("GODE900101HDFRRN00").success, false);
  assert.equal(CurpSchema.safeParse("GODE900101HXXRRN05").success, false);
  assert.equal(AddressSchema.safeParse("Calle de prueba\u0000 123").success, false);
  assert.equal(AddressSchema.safeParse("a".repeat(501)).success, false);
  assert.equal(SignUpSchema.safeParse({ ...credentials, passwordConfirmation: "otra contraseña" }).success, false);
  assert.equal(SignUpSchema.safeParse({ ...credentials, password: "a".repeat(129) }).success, false);
});

test("la API directa exige los tres campos y conserva protección de origen", async () => {
  for (const field of ["phoneNumber", "curp", "address"] as const) {
    const { post, database } = createTestAuth();
    const response = await post("/sign-up/email", { ...credentials, [field]: undefined });
    assert.equal(response.status, 400);
    assert.equal(database.user.length, 0);
    assert.equal(database.account.length, 0);
  }
  const { post, database } = createTestAuth();
  const response = await post("/sign-up/email", credentials, { origin: "https://untrusted.example" });
  assert.equal(response.status, 403);
  assert.equal(database.user.length, 0);
});

test("guarda el perfil y permite iniciar sesión sin verificar el correo ni enviar mensajes", async () => {
  const { instance, post, database, emails } = createTestAuth();
  const response = await post("/sign-up/email", { ...credentials, curp: credentials.curp.toLowerCase() });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.token, null);
  assert.equal(result.user.role, "user");
  assert.equal(database.user[0].role, "user");
  assert.equal(database.session.length, 0);
  assertPrivateFieldsAbsent(result.user);
  assert.equal(database.user[0].phoneNumber, "+525512345678");
  assert.equal(database.user[0].curp, credentials.curp);
  assert.equal(database.user[0].address, credentials.address);
  assert.notEqual(database.account[0].password, credentials.password);
  const context = await instance.$context;
  assert.equal(await context.password.verify({ password: credentials.password, hash: database.account[0].password as string }), true);
  assert.equal(emails.length, 0);
  assert.equal(database.verification.length, 0);
  assert.equal(database.user[0].emailVerified, false);

  const login = await post("/sign-in/email", { email: credentials.email, password: credentials.password });
  assert.equal(login.status, 200);
  assert.equal(database.session.length, 1);
  assert.equal(emails.length, 0);
  const cookie = login.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  assert.ok(cookie);
  const session = await instance.handler(new Request("http://localhost:3000/api/auth/get-session", { headers: { cookie } }));
  assert.equal(session.status, 200);
  const sessionData = await session.json();
  assert.equal(sessionData.user.emailVerified, false);
  assert.equal(sessionData.user.role, "user");
  assertPrivateFieldsAbsent(sessionData.user);

  const signedIn = await post("/sign-in/email", {
    email: credentials.email,
    password: credentials.password,
  });
  assert.equal(signedIn.status, 200);
  assertPrivateFieldsAbsent((await signedIn.json()).user);

  const duplicate = await post("/sign-up/email", credentials);
  assert.equal(duplicate.status, 200);
  const duplicateData = await duplicate.json();
  assert.equal(duplicateData.token, null);
  assert.deepEqual(Object.keys(duplicateData).sort(), Object.keys(result).sort());
  assertPrivateFieldsAbsent(duplicateData.user);
  assert.equal(database.user.length, 1);

  // Existing accounts may not yet have registration details.
  Object.assign(database.user[0], { phoneNumber: null, curp: null, address: null });
  const legacyLogin = await post("/sign-in/email", {
    email: credentials.email,
    password: credentials.password,
  });
  assert.equal(legacyLogin.status, 200);
  assertPrivateFieldsAbsent((await legacyLogin.json()).user);
});

test("limita registros en almacenamiento compartido e ignora IPs no confiables", async () => {
  const { post, database } = createTestAuth();
  for (let index = 0; index < 5; index++) {
    const response = await post("/sign-up/email", {}, { "x-forwarded-for": `192.0.2.${index + 1}` });
    assert.equal(response.status, 400);
  }
  const blocked = await post("/sign-up/email", credentials, { "x-forwarded-for": "192.0.2.99" });
  assert.equal(blocked.status, 429);
  assert.equal(database.user.length, 0);
  assert.equal(database.rateLimit.length, 1);
});

test("el registro no permite asignar roles desde el cliente", async () => {
  const parsed = SignUpSchema.parse({ ...credentials, role: "admin" });
  assert.equal("role" in parsed, false);

  for (const role of ["admin", "support", "analyst", "superadmin", ["admin"]]) {
    const { post, database } = createTestAuth();
    const response = await post("/sign-up/email", { ...credentials, role });
    assert.equal(response.status, 200);
    assert.equal(database.user[0].role, "user");
    assert.equal((await response.json()).user.role, "user");
  }
});

test("el usuario no puede cambiar su rol y la sesión refleja cambios internos", async () => {
  const { instance, post, database } = createTestAuth();
  assert.equal((await post("/sign-up/email", credentials)).status, 200);
  const login = await post("/sign-in/email", { email: credentials.email, password: credentials.password });
  assert.equal(login.status, 200);
  const cookie = login.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  assert.ok(cookie);

  for (const role of ["support", "analyst", "admin"]) {
    const response = await post("/update-user", { role }, { cookie });
    assert.equal(response.status, 400);
    assert.equal(database.user[0].role, "user");
  }

  const context = await instance.$context;
  // Trusted writes are only used to simulate staff assignment and demotion.
  for (const role of ["support", "analyst", "admin", "user"] as const) {
    await context.internalAdapter.updateUser(database.user[0].id as string, { role });
    const response = await instance.handler(new Request(
      "http://localhost:3000/api/auth/get-session?disableCookieCache=true",
      { headers: { cookie } },
    ));
    assert.equal(response.status, 200);
    const session = await response.json();
    assert.equal(session.user.role, role);
    assert.equal(hasRole(session.user.role, ["admin"]), role === "admin");
    assertPrivateFieldsAbsent(session.user);
  }
});

test("la autorización rechaza roles desconocidos y exige permiso explícito", () => {
  assert.equal(hasRole("user", ["support", "analyst", "admin"]), false);
  assert.equal(hasRole("support", ["analyst", "admin"]), false);
  assert.equal(hasRole("analyst", ["support", "admin"]), false);
  assert.equal(hasRole("admin", ["support"]), false);
  assert.equal(hasRole("admin", []), false);
  for (const role of [undefined, null, "superadmin", "admin,user", ["admin"], {}]) {
    assert.equal(hasRole(role, USER_ROLES), false);
  }
  assert.equal(hasRole("support", ["support", "admin"]), true);
  assert.equal(hasRole("analyst", ["analyst", "admin"]), true);
  assert.equal(hasRole("admin", ["admin"]), true);
});
