import RoleDashboard from "@/src/shared/components/dashboard/RoleDashboard";
import { requireDashboardRole } from "@/src/lib/auth-server";

export default async function SupportDashboard() {
  await requireDashboardRole("support");
  return <RoleDashboard role="support" />;
}
