import type { auth } from "@/src/lib/auth";
import type { users } from "@/src/db/schema";

export type { UserRole } from "../constants/roles";

export type User = typeof auth.$Infer.Session.user;
// Private database record; do not pass this object to client components.
export type UserRecord = typeof users.$inferSelect;

export type AuthActionResult = {
  error: string;
  success: string;
};
