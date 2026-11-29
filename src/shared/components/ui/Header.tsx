import Link from "next/link";
import Logo from "./Logo";
import GuestNavigation from "./GuestNavigation";
import { requireAuth } from "@/src/lib/auth-server";
import UserNavigation from "./UserNavigation";
export default async function Header() {
  const { isAuth } = await requireAuth();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="Riven, inicio">
          <Logo />
        </Link>
        {isAuth ? <UserNavigation /> : <GuestNavigation />}
      </div>
    </header>
  );
}
