import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function UserNavigation() {
  return (
    <nav className="site-nav" aria-label="Tu cuenta">
      <Link href="/dashboard" className="button button-secondary">
        Ir a mi panel <ArrowUpRight aria-hidden="true" />
      </Link>
    </nav>
  );
}
