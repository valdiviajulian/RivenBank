"use client";
import { useState } from "react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDown, LogOut, Moon, Sun } from "lucide-react";
import { signOut, useClientAuth } from "@/src/lib/auth-client";
import { USER_ROLE_LABELS } from "@/src/features/auth/constants/roles";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useTheme } from "../../hooks/useTheme";
export default function UserMenu() {
  const { user } = useClientAuth();
  const [leaving, setLeaving] = useState(false);
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const ThemeIcon = theme === "dark" ? Sun : Moon;
  return (
    <Menu as="div" className="relative">
      <MenuButton className="user-trigger" aria-label="Abrir menú de tu cuenta">
        <span className="user-avatar" aria-hidden="true">
          {user?.name?.slice(0, 1).toUpperCase() || "R"}
        </span>
        <span className="user-trigger-name">{user?.name || "Mi cuenta"}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </MenuButton>
      <MenuItems
        anchor="bottom end"
        transition
        className="user-dropdown origin-top-right transition duration-200 data-closed:scale-95 data-closed:opacity-0"
      >
        <div className="user-dropdown-profile">
          <p className="text-sm font-semibold break-words">{user?.name}</p>
          <p className="text-muted text-sm mt-1">
            {user?.role ? USER_ROLE_LABELS[user.role] : "Mi cuenta"}
          </p>
        </div>
        <MenuItem>
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <ThemeIcon size={20} aria-hidden="true" />
            {theme === "dark"
              ? "Cambiar a modo claro"
              : "Cambiar a modo oscuro"}
          </button>
        </MenuItem>
        <MenuItem>
          <button
            type="button"
            disabled={leaving}
            onClick={async () => {
              setLeaving(true);
              try {
                const result = await signOut();
                if (result.error) throw new Error();
                router.replace("/auth/login");
                router.refresh();
              } catch {
                setLeaving(false);
                toast.error("No pudimos cerrar tu sesión. Intenta de nuevo.");
              }
            }}
          >
            <LogOut size={20} aria-hidden="true" />
            {leaving ? "Cerrando sesión…" : "Cerrar sesión"}
          </button>
        </MenuItem>
      </MenuItems>
    </Menu>
  );
}
