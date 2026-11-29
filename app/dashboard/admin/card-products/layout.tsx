import { requireDashboardRole } from "@/src/lib/auth-server";
export default async function CardProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireDashboardRole("admin");
  return children;
}
