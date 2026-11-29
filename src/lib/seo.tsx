import type { Metadata } from "next";

export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://civictech.ar";
export const SITE_NAME = "civictech.ar";
export const HOME_DESCRIPTION =
  "Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de toda la Argentina.";
export const DATA_LICENSE =
  "https://creativecommons.org/licenses/by-nc-sa/4.0/";

/**
 * Open Graph base. Next no combina `openGraph` entre layout y página: el de la página reemplaza al del layout.
 * Por eso cada página arma el suyo con `pageMeta`, que repite estos campos.
 */
const OG_BASE = {
  type: "website",
  locale: "es_AR",
  siteName: SITE_NAME,
} as const;

/**
 * Metadata de una página: título, descripción, canonical y Open Graph completo con su URL.
 * `og:title` y `og:description` los completa Next a partir de `title` y `description`.
 *
 * Al definir `openGraph`, la página pierde la imagen de app/opengraph-image.tsx, así que se la volvemos a poner.
 * Las páginas con su propio opengraph-image.tsx (o la home, que usa el del root) pasan `ownImage` para no taparla:
 * una `images` explícita le gana a la imagen por archivo.
 */
export function pageMeta({
  title,
  description,
  path,
  ownImage = false,
}: {
  title?: string;
  description: string;
  path: string;
  ownImage?: boolean;
}): Metadata {
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      ...OG_BASE,
      url: path,
      ...(!ownImage && {
        images: [
          { url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME },
        ],
      }),
    },
  };
}

export const rootOpenGraph = OG_BASE;

/** Serializa JSON-LD sin dejar que un `<` del contenido cierre el `<script>`. */
export function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
  );
}
