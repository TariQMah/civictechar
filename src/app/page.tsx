import type { Metadata } from "next";
import { Home } from "@/components/home";
import { getProjects } from "@/lib/data";
import {
  DATA_LICENSE,
  HOME_DESCRIPTION,
  JsonLd,
  SITE,
  SITE_NAME,
  pageMeta,
} from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  description: HOME_DESCRIPTION,
  path: "/",
  ownImage: true,
});

export default async function Page() {
  const projects = await getProjects();
  const org = {
    "@type": "Organization",
    "@id": `${SITE}/#org`,
    name: SITE_NAME,
    url: SITE,
    email: "hola@civictech.ar",
  };
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${SITE}/#web`,
              name: SITE_NAME,
              url: SITE,
              inLanguage: "es-AR",
              publisher: { "@id": org["@id"] },
            },
            org,
            {
              "@type": "Dataset",
              name: "Directorio de tecnología cívica de la Argentina",
              description: `Listado abierto de ${projects.length} proyectos de tecnología cívica de la Argentina, provincia por provincia: mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos. Incluye provincia, lugar, tema, quién lo hace, estado y link de cada proyecto.`,
              url: `${SITE}/#api`,
              license: DATA_LICENSE,
              isAccessibleForFree: true,
              inLanguage: "es-AR",
              creator: { "@id": org["@id"] },
              keywords: [
                "tecnología cívica",
                "civic tech",
                "Argentina",
                "datos abiertos",
                "gobierno abierto",
              ],
              spatialCoverage: { "@type": "Place", name: "Argentina" },
              distribution: [
                {
                  "@type": "DataDownload",
                  encodingFormat: "application/json",
                  contentUrl: `${SITE}/api/proyectos`,
                },
              ],
            },
          ],
        }}
      />
      <Home />
    </>
  );
}
