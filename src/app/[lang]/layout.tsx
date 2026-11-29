import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { CookieConsent } from "@/components/cookie-consent";
import { I18nProvider } from "@/components/i18n-provider";
import { HTML_LANG, LANGS, OG_LOCALE, getDict, isLang } from "@/lib/i18n";
import { SITE, rootOpenGraph } from "@/lib/seo";
import "../globals.css";

// Fuentes alojadas en el sitio: no hay pedidos a Google Fonts (mejor para la privacidad).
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

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "es";
  const t = getDict(l);
  return {
    metadataBase: new URL(SITE),
    title: { default: t.meta.homeTitle, template: "%s · civictech.ar" },
    description: t.meta.homeDescription,
    openGraph: { ...rootOpenGraph, locale: OG_LOCALE[l] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html
      lang={HTML_LANG[lang]}
      className={`${inter.variable} ${grotesk.variable} antialiased`}
    >
      <body className="min-h-screen bg-surface text-ink">
        <I18nProvider lang={lang}>
          {children}
          <CookieConsent />
        </I18nProvider>
      </body>
    </html>
  );
}
