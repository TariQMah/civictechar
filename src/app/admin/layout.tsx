import type { Metadata } from "next";
import localFont from "next/font/local";
import { SITE } from "@/lib/seo";
import "../globals.css";

// El panel tiene su propio layout raíz: queda siempre en castellano y en modo claro.
const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
});
const grotesk = localFont({
  src: "../fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-grotesk",
  weight: "300 700",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Moderación", template: "%s · civictech.ar" },
  robots: { index: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html
      lang="es-AR"
      className={`light ${inter.variable} ${grotesk.variable} antialiased`}
    >
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
