import RoleDashboard from "@/src/shared/components/dashboard/RoleDashboard";
import { requireDashboardRole } from "@/src/lib/auth-server";

export default async function AdminDashboard() {
  await requireDashboardRole("admin");
  return <RoleDashboard role="admin" />;
}
