import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Home } from "@/components/home";
import { getProjects, getProvinces } from "@/lib/data";
import { JsonLd, SITE, pageMeta } from "@/lib/seo";

// Igual que en proyecto/[slug]: `params` fuera de <Suspense> para que una provincia inexistente devuelva 404.
export const instant = false;

export async function generateStaticParams() {
  const provinces = await getProvinces();
  return provinces.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/provincia/[id]">): Promise<Metadata> {
  const { id } = await params;
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) return {};
  const n = projects.filter((p) => p.province_id === id).length;
  const title = `Tecnología cívica en ${prov.name}`;
  const description =
    n > 0
      ? `${n} ${n === 1 ? "proyecto" : "proyectos"} de tecnología cívica en ${prov.name}: mapas, alertas y herramientas hechas por vecinos, organizaciones y gobiernos.`
      : `Todavía no hay proyectos de tecnología cívica de ${prov.name} en el mapa. Sumá el primero.`;
  return {
    ...pageMeta({
      title,
      description,
      path: `/provincia/${id}`,
      ownImage: true,
    }),
    // Sin proyectos la página es casi vacía: no se indexa hasta que se publique el primero (sale sola del noindex).
    ...(n === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function Page({ params }: PageProps<"/provincia/[id]">) {
  const { id } = await params;
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) notFound();
  const url = `${SITE}/provincia/${id}`;
  const here = projects.filter((p) => p.province_id === id);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "civictech.ar",
                  item: SITE,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: prov.name,
                  item: url,
                },
              ],
            },
            {
              "@type": "CollectionPage",
              "@id": url,
              url,
              name: `Tecnología cívica en ${prov.name}`,
              inLanguage: "es-AR",
              isPartOf: { "@id": `${SITE}/#web` },
              about: {
                "@type": "AdministrativeArea",
                name: prov.name,
                containedInPlace: { "@type": "Country", name: "Argentina" },
              },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: here.length,
                itemListElement: here.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: p.name,
                  ...(p.url && { url: p.url }),
                })),
              },
            },
          ],
        }}
      />
      <Home initialProvince={id} />
    </>
  );
}
