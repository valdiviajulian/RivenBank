# Meeti Auth Template

Base extraída de Meeti para empezar aplicaciones nuevas con Next.js, TypeScript, Better Auth, Drizzle y PostgreSQL.

## Inicio rápido

La copia local ya incluye un .env con un secreto nuevo y servicios locales. Para otra copia, crea .env a partir de .env.example y genera BETTER_AUTH_SECRET con:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Usa pnpm 12.5.1, indicado en package.json. La generación del lockfile está desactivada en pnpm-workspace.yaml; conserva este archivo al copiar la plantilla.

Desde esta carpeta:

    pnpm install
    docker-compose up -d
    pnpm run db:migrate
    pnpm run dev

Docker debe estar instalado y su motor iniciado. Si tu instalación usa el plugin, puedes ejecutar docker compose en lugar de docker-compose.

Abre http://localhost:3000. Los correos de desarrollo llegan a Mailpit: http://localhost:18025. No se envían a destinatarios reales con esta configuración.

Si no usas Docker, configura DATABASE_URL con una base PostgreSQL NUEVA y EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS y EMAIL_FROM con tu proveedor SMTP. EMAIL_SECURE=true corresponde a TLS directo (normalmente puerto 465). Mantén BETTER_AUTH_URL igual al origen de tu app.

## Incluido

- Registro, login, cierre de sesión, verificación por correo y recuperación de contraseña.
- Server actions, schemas Zod, servicios y repositorio de auth.
- Las cuatro tablas de Better Auth: users, sessions, accounts y verifications.
- Migración inicial exclusiva de auth con su historial de Drizzle.
- Dashboard protegido y estructura para agregar funcionalidades.
- Todos los archivos de shared: formularios, UI, navegación invitado/usuario, sidebar, tipografía, utilidades y upload.
- Nodemailer y plantillas HTML/texto para correos.

## Agregar funcionalidades

Crea tu siguiente módulo en src/features y sus rutas en app. Agrega tablas en src/db/schema y expórtalas desde index.ts. Genera una migración con pnpm run db:generate y aplícala con pnpm run db:migrate. Nunca apuntes esta plantilla a la base original de Meeti.

requireAuth devuelve { session, isAuth }; cada server action o endpoint privado debe comprobar session. El layout protege la navegación al dashboard, pero no sustituye la autorización de cada operación.

## Datos del registro

Las cuentas nuevas requieren `phoneNumber`, `curp` y `address` en el formulario, la acción del servidor y `/api/auth/sign-up/email`. El celular mexicano se guarda con formato `+52` y 10 dígitos. La CURP se convierte a mayúsculas y se validan su estructura, fecha y dígito verificador. Esto valida la captura; no consulta RENAPO ni acredita identidad o titularidad del celular. La dirección requiere entre 10 y 500 caracteres.

Better Auth persiste estos campos, pero los excluye de respuestas de registro, login y sesión mediante `returned: false`. `User` representa el usuario de sesión; `UserRecord` representa el registro privado de base de datos. Los repositorios de autenticación consultan únicamente los campos necesarios. Las contraseñas conservan sus espacios y Better Auth se encarga de su hash; no se registran contraseñas ni datos del perfil en las acciones.

El registro conserva la verificación de correo obligatoria y devuelve el mismo mensaje para correos nuevos y existentes. La acción pasa por el handler de Better Auth para aplicar el mismo límite que la API: cinco intentos por minuto, con contadores en PostgreSQL. `AUTH_TRUSTED_IP_HEADER` debe nombrar únicamente una cabecera que el proxy de despliegue reemplace con la IP real; si está vacío, se usa un contador compartido por ruta. No configures cabeceras de IP que el cliente pueda falsificar.

Antes de arrancar, aplica las migraciones con `pnpm run db:migrate`. El historial actual comienza con `0000_late_thena.sql`, que crea las tablas de autenticación, los campos del perfil y los roles en una base nueva. Los campos del perfil permiten `NULL` para conservar cuentas anteriores, pero son obligatorios para registros nuevos. Si tu base ya tiene las tablas originales y carece de historial de Drizzle, primero verifica y registra el esquema inicial como baseline con tu procedimiento de despliegue; no intentes recrear tablas existentes. Conserva el historial aplicado a cada base.

Los datos del perfil se guardan como texto y no tienen cifrado adicional a nivel de aplicación. Usa HTTPS en producción y configura cifrado y acceso restringido en PostgreSQL y sus respaldos.

## Roles de usuario

Cada usuario tiene un rol, disponible en `session.user.role` y tipado como `UserRole`:

| Valor | Perfil |
| --- | --- |
| `user` | Cliente |
| `support` | Soporte |
| `analyst` | Analista |
| `admin` | Administrador |

`USER_ROLES`, `DEFAULT_USER_ROLE` y `USER_ROLE_LABELS` se definen en `src/features/auth/constants/roles.ts`. Better Auth y PostgreSQL comparten esos valores. La columna obligatoria `users.role` usa el enum `user_role` y recibe `user` por defecto en los nuevos registros.

El campo `role` está configurado con `input: false`: no se acepta asignarlo desde formularios, registros públicos ni actualizaciones de perfil. La asignación de soporte, analista o administrador se realiza mediante operaciones internas de confianza sobre la base de datos. Para establecer el primer administrador, un operador autorizado puede actualizar una cuenta verificada por su ID:

```sql
UPDATE users
SET role = 'admin'
WHERE id = 'ID_DE_LA_CUENTA_VERIFICADA'
  AND email_verified = true
RETURNING id, role;
```

Para proteger una operación del servidor, usa `requireRole` desde `src/lib/auth-server.ts` antes de leer o modificar datos:

```ts
const session = await requireRole(["support", "admin"]);
```

El guard devuelve la sesión o lanza `APIError` con estado 401 si falta autenticación y 403 si el rol no está permitido. Consulta el rol actual en la base de datos sin usar la caché de cookies, para respetar las bajas de permisos. Los roles permitidos se enumeran explícitamente por operación; incluye `admin` cuando corresponda. `hasRole` puede usarse para adaptar la interfaz, y la autorización de cada operación se comprueba en el servidor.

Antes de usar los roles, aplica las migraciones con `pnpm run db:migrate` siguiendo las indicaciones sobre bases existentes de la sección anterior.

## Autenticación en el cliente

`src/lib/auth-client.ts` exporta `authClient`, `useSession`, `useClientAuth`, `requireClientAuth`, `signOut` y los equivalentes asíncronos de los métodos del servidor:

| Servidor | Cliente |
| --- | --- |
| `getServerSession()` | `getClientSession()` |
| `requireAuth()` | `requireClientAuth()` con await o `useClientAuth()` durante el render |
| `requireRole(roles)` | `requireRole(roles)` |
| `requireDashboardRole(role)` | `requireDashboardRole(role)` |
| `requireBankingPage()` | `requireBankingPage()` |

En el servidor puedes obtener sesión y usuario en una sola llamada:

```ts
import { requireAuth } from "@/src/lib/auth-server";

const { session, user, isAuth } = await requireAuth();
```

En un componente cliente usa el hook, sin await ni un efecto para cargar la sesión:

```tsx
"use client";

import { useClientAuth } from "@/src/lib/auth-client";

export default function MiPagina() {
  const { session, user, isAuth, isPending, error } = useClientAuth();
  if (isPending) return <p>Cargando...</p>;
  if (error) return <p>No se pudo comprobar la sesión.</p>;
  if (!isAuth) return <p>Inicia sesión para continuar.</p>;
  return <p>Hola, {user.name}</p>;
}
```

`useClientAuth()` comparte la sesión reactiva de Better Auth entre componentes y devuelve `session`, `user`, `isAuth`, `isPending`, `isRefetching`, `error` y `refetch`. Mientras carga o existe un error, la sesión y el usuario devueltos son `null` y `isAuth` es `false`. Para refrescar el rol explícitamente usa `await refetch({ query: { disableCookieCache: true } })`. `session` tiene el mismo formato de Better Auth en ambos entornos: contiene `session.user` y `session.session`; `user` es el acceso directo a `session.user`.

Para un evento o un efecto que necesite una consulta nueva puedes usar:

```ts
import { requireClientAuth } from "@/src/lib/auth-client";

const { session, user, isAuth } = await requireClientAuth();
```

`requireClientAuth` devuelve `{ session, user, isAuth }`, igual que `requireAuth` del servidor. `requireAuth` importado de `auth-client` sigue disponible como alias compatible de `requireClientAuth`. Estas funciones devuelven `null` en `session` y `user` si no hay sesión; no redirigen automáticamente.

Los métodos asíncronos del cliente consultan `/api/auth/get-session` con cookies, sin caché del navegador ni caché de sesión en cookies. `requireRole` devuelve la sesión o lanza `AuthClientError` con `statusCode` 401/403. Los fallos de red o del servidor lanzan un error y no se interpretan como un cierre de sesión.

Usa los métodos asíncronos desde eventos o efectos; los componentes cliente no deben ser funciones async. `requireDashboardRole` y `requireBankingPage` navegan con `window.location.replace` al login o al panel permitido y devuelven `null` cuando redirigen. Comprueba ese resultado antes de continuar:

```ts
import { requireBankingPage } from "@/src/lib/auth-client";

async function handleOpenBanking() {
  const session = await requireBankingPage();
  if (!session) return;
  // Continuar la interacción del usuario autenticado.
}
```

Estas comprobaciones controlan la experiencia de la interfaz. Cada operación privada sigue comprobando autenticación, rol y propiedad de datos en el servidor mediante `auth-server`.

## Dashboards y banca personal

Después del login o de confirmar el correo, `/dashboard` consulta la sesión en el servidor y envía a la ruta correspondiente. Si una persona visita el panel de otro rol por URL, se redirige a su propio panel.

| Rol | Dashboard | Banca personal |
| --- | --- | --- |
| Cliente | `/dashboard/cliente` | Sí |
| Soporte | `/dashboard/soporte` | Sí |
| Analista | `/dashboard/analista` | No |
| Administrador | `/dashboard/admin` | Sí |

`src/features/auth/constants/dashboard.ts` centraliza las rutas, los títulos y `BANKING_ROLES`. El menú de escritorio y móvil usa esta misma configuración. Los dashboards individuales se protegen con `requireDashboardRole`; `/dashboard/banca` usa `requireBankingPage` para comprobar el acceso. Las sesiones del servidor se leen sin caché de cookies para respetar cambios de rol.

Clientes, soporte y administradores comparten el acceso al espacio de banca personal; el analista permanece en su panel de análisis. La página de banca conserva la estructura y la protección para incorporar las funcionalidades que se implementen después. Cada futura operación privada debe comprobar el rol y usar `session.user.id` como propietario de los datos.

El módulo de tarjetas se retiró. Se conserva su migración histórica aplicada y se agrega una migración incremental para retirar la tabla vacía, sin reescribir el historial de la base de datos.

## Apariencia clara y oscura

El menú de la cuenta, junto a «Cerrar sesión», permite cambiar entre modo claro y oscuro. La preferencia se guarda en `localStorage` con la clave `riven-theme` y se sincroniza entre pestañas. Si no hay preferencia guardada, se usa el modo claro. Si el navegador bloquea el almacenamiento, el cambio sigue funcionando durante la visita actual.

El script inicial del layout aplica la preferencia antes de mostrar el contenido. Los colores se definen mediante variables semánticas en `app/globals.css`, incluyendo formularios, diálogos, estados y notificaciones. `pnpm run test:theme` verifica restauración, persistencia, sincronización y contraste de texto en ambas paletas.

## Números de cuenta de Riven

Cada cuenta de `bank_accounts` tiene `accountNumber` (`account_number`), un identificador aleatorio de 12 dígitos, obligatorio y único. Las cuentas existentes reciben su número mediante la migración `0007_bank-account-numbers`; las nuevas lo generan al emitir la primera tarjeta vinculada. Recuperar una cuenta existente conserva su número.

En banca aparece como «Cuenta vinculada». Las tarjetas que apuntan al mismo `accountId` comparten ese número. Es un identificador interno de Riven; las transferencias y saldos todavía no están implementados.

## Números de tarjeta de prueba

Cada tarjeta tiene `cardNumber` (`cards.card_number`), un número interno de prueba de 16 dígitos, generado con aleatoriedad criptográfica y sin prefijo fijo. La base exige unicidad y que sus últimos cuatro dígitos coincidan con `last4`. Estos identificadores pertenecen a la simulación de Riven y no representan tarjetas de una red de pagos.

`issueCard` genera el número para las tarjetas nuevas y cifra el mismo valor en `panEncrypted` mediante AES-256-GCM. Configura `CARD_PAN_ENCRYPTION_KEY` con una clave hexadecimal de 32 bytes (64 caracteres) antes de emitir tarjetas o ejecutar `pnpm run db:migrate`. Conserva esa clave para poder leer los registros existentes.

La migración `0005_complete-demo-card-numbers` introdujo los números completos. `0006_random-card-numbers` permite reemplazar el prefijo anterior por números aleatorios conservando la terminación. `db:migrate` aplica las migraciones, reemplaza los identificadores antiguos con prefijo `0000` y sincroniza el cifrado; puede ejecutarse de nuevo sin reasignar los números aleatorios ni cambiar cifrados que ya coinciden. `pnpm run test:cards` comprueba generación y cifrado.

## Shared y uploads

Se conservaron todos los archivos de shared. DashboardNavigation muestra el panel del rol y los enlaces bancarios autorizados. NotificationsPanel recibe count y href y no consulta APIs: permanece oculto mientras no se configure. UserMenu muestra el perfil y permite cerrar sesión.

UploadImage usa un contrato genérico { image: string } con FormProvider. Se conserva /api/uploadthing y sus utilidades para que este componente pueda reutilizarse; no forma parte del auth. Para usarlo configura UPLOADTHING_TOKEN. El endpoint meetiUploader se conserva para mantener compatibilidad.

## Comprobaciones

    pnpm run lint
    pnpm run typecheck
    pnpm run test:auth
    pnpm run build

`test:auth` usa Better Auth con almacenamiento en memoria y correo simulado. Comprueba validación, persistencia, hash de contraseña, verificación de correo, protección de origen, privacidad de respuestas, límites de registro y protección de roles frente a asignaciones públicas y cambios de permisos, sin crear cuentas ni enviar correos reales. La migración de PostgreSQL debe comprobarse además en una base de pruebas.

`test:auth` también comprueba la selección del dashboard de cada rol y que el analista no tenga acceso a la navegación bancaria.

Verifica también registro, correo de verificación, login, logout y recuperación en una base de pruebas. La migración no incluye comunidades ni notificaciones. No se copió el historial Git, las credenciales ni los datos de Meeti.
