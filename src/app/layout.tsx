import type { Metadata } from "next";
import localFont from "next/font/local";
import { CookieConsent } from "@/components/cookie-consent";
import "./globals.css";

// Fuentes alojadas en el sitio: no hay pedidos a Google Fonts (mejor para la privacidad).
const inter = localFont({ src: "./fonts/inter-latin-wght-normal.woff2", variable: "--font-inter", weight: "100 900" });
const grotesk = localFont({ src: "./fonts/space-grotesk-latin-wght-normal.woff2", variable: "--font-grotesk", weight: "300 700" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://civictech.ar";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "civictech.ar — Tecnología cívica, provincia por provincia",
    template: "%s · civictech.ar",
  },
  description:
    "Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de toda la Argentina.",
  openGraph: { type: "website", locale: "es_AR", siteName: "civictech.ar" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${inter.variable} ${grotesk.variable} antialiased`}>
      <body className="min-h-screen">
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
