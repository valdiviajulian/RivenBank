import { requireAuth } from "@/src/lib/auth-server";
import { redirect } from "next/navigation";
import { getDashboardPath } from "@/src/features/auth/constants/dashboard";

export default async function DashboardPage() {
  const { session } = await requireAuth();
  if (!session) redirect("/auth/login");

  redirect(getDashboardPath(session.user.role));
}
