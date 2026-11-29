import RoleDashboard from "@/src/shared/components/dashboard/RoleDashboard";
import { requireDashboardRole } from "@/src/lib/auth-server";

export default async function AnalystDashboard() {
  await requireDashboardRole("analyst");
  return <RoleDashboard role="analyst" />;
}
