import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { SignUpCredentialsSchema } from "../features/auth/schemas/authSchema";
import { DEFAULT_USER_ROLE, USER_ROLES } from "../features/auth/constants/roles";
import {
  AddressSchema,
  CurpSchema,
  PhoneNumberSchema,
} from "../features/auth/schemas/registrationSchema";
import { db } from "../db";
import * as schema from "../db/schema";
import { AuthEmailService } from "../emails/services/AuthEmailService";

export const auth = betterAuth({
  appName: process.env.APP_NAME || "Mi App",
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema,
  }),
  user: {
    additionalFields: {
      role: {
        type: [...USER_ROLES],
        required: true,
        defaultValue: DEFAULT_USER_ROLE,
        input: false,
        returned: true,
      },
      phoneNumber: {
        type: "string",
        required: true,
        returned: false,
        validator: { input: PhoneNumberSchema },
      },
      curp: {
        type: "string",
        required: true,
        returned: false,
        validator: { input: CurpSchema },
      },
      address: {
        type: "string",
        required: true,
        returned: false,
        validator: { input: AddressSchema },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const result = SignUpCredentialsSchema.safeParse(ctx.body);
      if (!result.success) {
        throw new APIError("BAD_REQUEST", {
          message: "Revisa los datos de registro e intenta nuevamente.",
        });
      }

      return { context: { body: { ...ctx.body, ...result.data } } };
    }),
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: {
      "/sign-up/email": { window: 60, max: 5 },
    },
  },
  advanced: {
    ipAddress: {
      // Only trust a header that the deployment proxy overwrites.
      // Without one, Better Auth uses a shared rate-limit bucket.
      ipAddressHeaders: process.env.AUTH_TRUSTED_IP_HEADER
        ? [process.env.AUTH_TRUSTED_IP_HEADER]
        : [],
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: false,
    sendResetPassword: async ({ user, url }) => {
      const { name, email } = user;
      await AuthEmailService.sendPasswordResetToken({ name, email, url });
    },
  },
  plugins: [nextCookies()],
});
