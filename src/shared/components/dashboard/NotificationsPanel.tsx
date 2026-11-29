import { Bell as BellIcon } from "lucide-react";
import Link from "next/link";

type Props = {
  count?: number;
  href?: React.ComponentProps<typeof Link>["href"];
};

// Componente visual reutilizable: conecta count y href al agregar notificaciones.
export default function NotificationsPanel({ count = 0, href }: Props) {
  if (!href) return null;
  return (
    <Link href={href} className="relative rounded-full p-1 text-[var(--muted)]">
      <span className="sr-only">Notificaciones</span>
      <BellIcon aria-hidden="true" className="size-6" />
      {count > 0 && (
        <span className="absolute -top-2 -right-2 rounded-full bg-[var(--danger-soft)] px-2 text-xs text-[var(--danger-text)]">
          {count}
        </span>
      )}
    </Link>
  );
}
