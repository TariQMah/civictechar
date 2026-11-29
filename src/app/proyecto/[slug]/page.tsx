import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProjects } from "@/lib/data";
import { clip, loadProject, placeOf, whereOf } from "@/lib/project";
import { JsonLd, SITE, pageMeta } from "@/lib/seo";
import { ESTADOS, TIPOS, shortMonth } from "@/lib/types";

// Se espera `params` fuera de <Suspense> a propósito: así un slug que no existe devuelve un 404 de verdad (y no un
// 200 con el contenido de "no encontrado"), y los proyectos aprobados después se generan completos en la primera
// visita. A cambio, la navegación a esas fichas nuevas puede esperar al servidor, cosa que avisa la validación de dev.
export const instant = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/proyecto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadProject(slug);
  if (!data) return {};
  const { p, prov } = data;
  const where =
    p.is_national && !prov
      ? "la Argentina"
      : (placeOf(p) ?? prov?.name ?? "la Argentina");
  const description = p.description
    ? clip(p.description)
    : `${p.name}: proyecto de tecnología cívica de ${whereOf(p, prov?.name)}.`;
  return {
    ...pageMeta({
      title: `${p.name}, tecnología cívica en ${where}`,
      description,
      path: `/proyecto/${p.slug}`,
      ownImage: true,
    }),
    // Sin descripción la ficha es solo un nombre: no vale la pena que se indexe hasta que alguien la complete.
    ...(!p.description && { robots: { index: false, follow: true } }),
  };
}

export default async function Page({ params }: PageProps<"/proyecto/[slug]">) {
  const { slug } = await params;
  const data = await loadProject(slug);
  if (!data) notFound();
  const { p, prov, projects } = data;
  const t = p.tipo
    ? TIPOS[p.tipo]
    : { ink: "#374151", tint: "#f3f4f6", dot: "#9ca3af" };
  const where = whereOf(p, prov?.name);
  const url = `${SITE}/proyecto/${p.slug}`;

  // Otros proyectos del mismo lugar; si es nacional, del mismo tema. Primero los que tienen descripción.
  const related = projects
    .filter(
      (x) =>
        x.id !== p.id &&
        (prov
          ? x.province_id === prov.id
          : x.is_national || (p.tema && x.tema === p.tema)),
    )
    .sort((a, b) => Number(!!b.description) - Number(!!a.description))
    .slice(0, 6);

  const facts: [string, React.ReactNode][] = [
    ...(prov
      ? [
          [
            "Provincia",
            <Link key="p" href={`/provincia/${prov.id}`}>
              {prov.name}
            </Link>,
          ] as [string, React.ReactNode],
        ]
      : []),
    ...(placeOf(p) && placeOf(p) !== prov?.name
      ? [["Lugar", placeOf(p)] as [string, React.ReactNode]]
      : []),
    ...(p.is_national
      ? [["Alcance", "Todo el país"] as [string, React.ReactNode]]
      : []),
    ...(p.tema ? [["Tema", p.tema] as [string, React.ReactNode]] : []),
    ...(p.tipo ? [["Quién lo hace", p.tipo] as [string, React.ReactNode]] : []),
    ...(p.maker ? [["Hecho por", p.maker] as [string, React.ReactNode]] : []),
    [
      "Estado",
      p.reviewed_on
        ? `${p.status} · revisado ${shortMonth(p.reviewed_on)}`
        : p.status,
    ],
  ];

  const crumbs = [
    { name: "civictech.ar", item: SITE },
    ...(prov
      ? [{ name: prov.name, item: `${SITE}/provincia/${prov.id}` }]
      : []),
    { name: p.name, item: url },
  ];

  return (
    <div className="min-h-screen bg-white text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                ...c,
              })),
            },
            {
              "@type": "WebPage",
              "@id": url,
              url,
              name: p.name,
              inLanguage: "es-AR",
              isPartOf: { "@id": `${SITE}/#web` },
              mainEntity: {
                "@type": "CreativeWork",
                name: p.name,
                ...(p.description && { description: p.description }),
                ...(p.url && { url: p.url }),
                ...(p.maker && {
                  creator: { "@type": "Organization", name: p.maker },
                }),
                ...(p.tema && { keywords: [p.tema, "tecnología cívica"] }),
                spatialCoverage: {
                  "@type": "Place",
                  name: where,
                  address: {
                    "@type": "PostalAddress",
                    ...(prov && { addressRegion: prov.name }),
                    addressCountry: "AR",
                  },
                },
              },
            },
          ],
        }}
      />
      <SiteHeader />
      <main className="mx-auto max-w-[1240px] px-8 pt-16 pb-32">
        <nav aria-label="Estás en" className="text-sm text-muted">
          <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 gap-y-1 p-0">
            <li>
              <Link href="/" className="text-muted no-underline">
                Inicio
              </Link>
            </li>
            {prov && (
              <li className="flex items-center gap-2">
                <span aria-hidden="true">›</span>
                <Link
                  href={`/provincia/${prov.id}`}
                  className="text-muted no-underline"
                >
                  {prov.name}
                </Link>
              </li>
            )}
            <li className="flex items-center gap-2">
              <span aria-hidden="true">›</span>
              <span aria-current="page" className="text-ink">
                {p.name}
              </span>
            </li>
          </ol>
        </nav>

        <div className="mt-12 flex flex-wrap items-start gap-x-20 gap-y-14">
          <div className="min-w-0 flex-[1_1_560px]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="rounded-full px-2.5 py-[5px] text-xs font-semibold"
                style={{ color: t.ink, background: t.tint }}
              >
                {p.tipo ?? "Sin clasificar"}
              </span>
              <span className="text-sm text-muted">{where}</span>
            </div>
            <h1 className="mt-5 max-w-[18ch] font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
              {p.name}
            </h1>
            <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
              {p.description ??
                "Todavía no tenemos una descripción de este proyecto. Si lo conocés, contanos de qué se trata."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-[9px] py-1 text-xs font-semibold text-body">
                <span
                  className="size-[7px] rounded-full"
                  style={{ background: ESTADOS[p.status] }}
                />
                {p.status}
              </span>
              {p.repo_url && (
                <span className="rounded-full bg-[#f3f4f6] px-[9px] py-1 text-xs font-semibold">
                  Código abierto
                </span>
              )}
              {p.open_data && (
                <span className="rounded-full bg-[#f3f4f6] px-[9px] py-1 text-xs font-semibold">
                  Datos públicos
                </span>
              )}
            </div>

            {(p.url || p.repo_url) && (
              <div className="mt-9 flex flex-wrap gap-3">
                {p.url && (
                  <a
                    href={p.url}
                    className="arrow-link rounded-full bg-ink px-5 py-[13px] text-[15px] font-semibold text-white no-underline hover:text-white"
                  >
                    Visitar {p.name} <span className="arrow">↗</span>
                  </a>
                )}
                {p.repo_url && (
                  <a
                    href={p.repo_url}
                    className="rounded-full border-[1.5px] border-ink px-5 py-3 text-[15px] font-semibold text-ink no-underline"
                  >
                    Ver el código ↗
                  </a>
                )}
              </div>
            )}

            {p.help_wanted.length > 0 && (
              <div className="mt-10 max-w-[58ch] rounded-[18px] bg-accent-soft px-6 py-5 text-[15px] leading-[1.6]">
                <b className="font-semibold">Buscan ayuda con:</b>{" "}
                {p.help_wanted.join(", ")}.{" "}
                {p.url
                  ? "Escribiles desde su sitio."
                  : "Escribinos y te ponemos en contacto."}
              </div>
            )}
          </div>

          <aside className="w-full flex-[0_1_380px]">
            <dl className="m-0 rounded-3xl bg-soft p-7">
              {facts.map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-6 border-b border-line py-3.5 text-[15px] first:pt-0 last:border-0 last:pb-0"
                >
                  <dt className="text-muted">{k}</dt>
                  <dd className="m-0 text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 px-1 text-sm leading-[1.6] text-muted">
              ¿Sos parte de este proyecto o ves un dato mal?{" "}
              <a
                href={`mailto:hola@civictech.ar?subject=${encodeURIComponent(`Corrección: ${p.name}`)}`}
                className="text-ink"
              >
                Escribinos
              </a>{" "}
              y lo corregimos.
            </p>
          </aside>
        </div>

        {related.length > 0 && (
          <section
            aria-labelledby="h-rel"
            className="mt-28 border-t border-line-soft pt-16"
          >
            <h2
              id="h-rel"
              className="font-display text-[32px] leading-[1.05] font-bold tracking-[-0.03em]"
            >
              {prov
                ? `Más tecnología cívica en ${prov.name}`
                : "Más proyectos de alcance nacional"}
            </h2>
            <ul className="m-0 mt-8 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5 p-0">
              {related.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/proyecto/${r.slug}`}
                    className="card-hover flex h-full flex-col gap-2 rounded-3xl border border-line p-6 no-underline"
                  >
                    <span className="font-display text-lg leading-[1.2] font-bold text-ink">
                      {r.name}
                    </span>
                    {r.description && (
                      <span className="line-clamp-2 text-sm leading-[1.55] text-muted">
                        {r.description}
                      </span>
                    )}
                    <span className="mt-auto pt-1 text-[13px] text-muted">
                      {[r.tema, r.place].filter(Boolean).join(" · ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {prov && (
              <Link
                href={`/provincia/${prov.id}`}
                className="mt-8 inline-flex text-[15px] font-semibold"
              >
                Ver todos los proyectos de {prov.name} →
              </Link>
            )}
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
