import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Motion from "@/src/shared/components/ui/Motion";
import AppToasters from "@/src/shared/components/ui/AppToasters";
import { themeInitScript } from "@/src/shared/utils/theme";

const suisse = localFont({
  src: "./fonts/SuisseIntl-Regular.woff2",
  variable: "--font-suisse",
  weight: "400",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  title: process.env.APP_NAME || "Riven",
  description: "Riven. Tu banca y tus tarjetas, en un espacio simple y claro.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-theme="light"
      suppressHydrationWarning
      className={`${suisse.variable} h-full antialiased`}
    >
      <head>
        <script
          id="riven-theme-init"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="min-h-full">
        <a href="#main-content" className="skip-link">
          Saltar al contenido
        </a>
        <Motion>{children}</Motion>
        <AppToasters />
      </body>
    </html>
  );
}
