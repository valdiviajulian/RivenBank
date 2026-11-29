import { requireDashboardRole } from "@/src/lib/auth-server";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireDashboardRole("admin");
  return <>{children}</>;
}
