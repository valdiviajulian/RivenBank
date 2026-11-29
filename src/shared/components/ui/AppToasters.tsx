"use client";

import { Toaster } from "sileo";
import { Toaster as AuthToaster } from "react-hot-toast";
import { useTheme } from "../../hooks/useTheme";

export default function AppToasters() {
  const { theme } = useTheme();
  return (
    <>
      <Toaster
        theme={theme}
        options={{
          fill: "var(--surface)",
          styles: {
            title: "theme-toast-title",
            description: "theme-toast-description",
          },
        }}
      />
      <AuthToaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "12px",
            fontSize: "14px",
            color: "var(--foreground)",
            background: "var(--surface)",
            border: "1px solid var(--line)",
          },
        }}
      />
    </>
  );
}
