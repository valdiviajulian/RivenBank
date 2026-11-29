import Link from "next/link";
import Logo from "../ui/Logo";
import DashboardNavigation from "./DashboardNavigation";
import type { UserRole } from "@/src/features/auth/constants/roles";
export default function MobileSidebar({ role }: { role: UserRole }) {
  return (
    <div className="mobile-sidebar">
      <Link href="/" className="brand" aria-label="Riven, inicio">
        <Logo />
      </Link>
      <DashboardNavigation role={role} />
    </div>
  );
}
