import { requireAuth } from "@/src/lib/auth-server";
import { redirect } from "next/navigation";
import DashboardPanel from "@/src/shared/components/dashboard/DashboardPanel";
import type { Metadata } from "next";
import { generatePageTitle } from "@/src/shared/utils/metadata";
export const metadata: Metadata = { title: generatePageTitle("Mi espacio") };
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, user } = await requireAuth();
  if (!session || !user) redirect("/auth/login");
  return (
    <div className="dashboard-shell">
      <DashboardPanel role={user.role} />
      <main id="main-content" tabIndex={-1} className="dashboard-main">
        {children}
      </main>
    </div>
  );
}
