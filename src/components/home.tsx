import Link from "next/link";
import { getCurrentMonth, getPortals, getProjects } from "@/lib/data";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { SITE } from "@/lib/seo";
import { longMonth } from "@/lib/types";
import { CopyButton } from "./copy-button";
import { Explorer } from "./explorer";
import { HeroNational, HeroProvince } from "./hero";
import { NewsletterForm } from "./newsletter-form";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

const API_SAMPLE = `GET ${SITE}/api/proyectos

[
  {
    "nombre": "Cota Cero",
    "provincia": "Santa Fe",
    "quien": "Vecinos",
    "tema": "Inundaciones",
    "estado": "Activo",
    "url": "https://cotacerosf.com"
  },
  …
]`;

/** Home completa. La usan `/` y `/provincia/[id]` (con la provincia ya elegida). */
export async function Home({ initialProvince }: { initialProvince?: string }) {
  const [projects, portals, month] = await Promise.all([
    getProjects(),
    getPortals(),
    getCurrentMonth(),
  ]);
  const located = projects.filter((p) => p.province_id);
  const provsWith = new Set(located.map((p) => p.province_id)).size;
  const nationalCount = projects.filter((p) => p.is_national).length;
  // El destacado del mes actual o, si no hay, el último anterior. Los meses futuros esperan su turno.
  const featured = projects
    .filter((p) => p.featured_month && p.featured_month.slice(0, 10) <= month)
    .sort((a, b) => b.featured_month!.localeCompare(a.featured_month!))[0];
  const prov = initialProvince
    ? PROVINCE_SHAPES.find((p) => p.id === initialProvince)
    : undefined;
  const inProv = prov
    ? located.filter((p) => p.province_id === prov.id).length
    : 0;

  return (
    <div className="min-h-screen bg-white text-ink">
      <SiteHeader />

      <main>
        {prov ? (
          <HeroProvince
            name={prov.name}
            count={inProv}
            national={nationalCount}
          />
        ) : (
          <HeroNational
            total={projects.length}
            provsWith={provsWith}
            national={nationalCount}
          />
        )}

        {featured && (
          <section
            aria-label="Proyecto del mes"
            className="mx-auto max-w-[1240px] px-8 pb-[88px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-10 rounded-[32px] bg-soft px-[clamp(24px,4vw,56px)] py-12">
              <div className="min-w-0 flex-[1_1_420px]">
                <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-ink">
                  <span className="size-2 rounded-full bg-accent" />
                  Proyecto del mes · {longMonth(featured.featured_month!)}
                </p>
                <h2 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
                  {featured.name}
                </h2>
                <p className="mt-3.5 max-w-[52ch] text-[17px] leading-[1.65] text-muted">
                  {featured.description}
                </p>
                {featured.url && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={featured.url}
                      className="arrow-link rounded-full bg-ink px-5 py-[13px] text-[15px] font-semibold text-white no-underline hover:text-white"
                    >
                      Visitar {featured.name} <span className="arrow">↗</span>
                    </a>
                  </div>
                )}
              </div>
              <NewsletterForm />
            </div>
          </section>
        )}

        <Explorer
          projects={projects}
          portals={portals}
          initialProvince={initialProvince}
        />

        <section id="que-es" className="border-y border-line-soft bg-soft">
          <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-14 gap-y-10 px-8 py-28">
            <h2 className="col-span-full font-display text-[40px] font-bold tracking-[-0.03em]">
              Qué entra en el mapa
            </h2>
            {[
              [
                "Resuelve algo de un lugar",
                "Baches, inundaciones, patrimonio, transporte, ambiente: un problema concreto de una ciudad o provincia.",
              ],
              [
                "Está online y es abierto",
                "Cualquiera puede usarlo o consultarlo, sin pagar. Si usa datos públicos, mejor.",
              ],
              [
                "Dice quién lo hace y si sigue vivo",
                "Vecinos, emprendimientos, organizaciones, universidades, gobiernos o espacios políticos: todos entran, con una etiqueta clara. Cada ficha muestra si está activa, pausada o archivada, y cuándo la revisamos.",
              ],
              [
                "Lo chequeamos solos",
                "Una vez por semana un robot revisa que cada link responda. Si un proyecto deja de responder, pasa a “pausado” hasta que alguien confirme que sigue vivo.",
              ],
            ].map(([t, d]) => (
              <div key={t}>
                <h3 className="mb-2 font-display text-xl font-bold">{t}</h3>
                <p className="m-0 text-[15px] leading-[1.55] text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="api"
          className="mx-auto max-w-[1240px] scroll-mt-6 px-8 pt-[120px]"
        >
          <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
            <div className="min-w-0 flex-[1_1_360px]">
              <p className="mb-3 text-sm font-medium text-muted">API abierta</p>
              <h2 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
                El mapa también es un dato abierto
              </h2>
              <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.65] text-muted">
                Todo el directorio está disponible como JSON, sin registro.
                Usalo para tu propio mapa, una investigación o un bot. Licencia
                CC BY-NC-SA: citá la fuente y compartí igual.
              </p>
              <CopyButton
                text={`${SITE}/api/proyectos`}
                label="Copiar el endpoint"
              />
            </div>
            <pre className="m-0 min-w-0 flex-[1_1_520px] overflow-x-auto rounded-3xl bg-ink p-7 font-mono text-[13px] leading-[1.7] text-[#e5e7eb]">
              {API_SAMPLE}
            </pre>
          </div>
        </section>

        <section id="suma" className="mx-auto max-w-[1240px] px-8 py-[120px]">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[36px] bg-ink px-[clamp(28px,5vw,64px)] py-[72px] text-white">
            <div className="min-w-0 flex-[1_1_420px]">
              <h2 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
                ¿Hiciste algo para tu ciudad?
              </h2>
              <p className="mt-3 text-[17px] text-[#cbd2dc]">
                Sumalo al mapa. Revisamos cada proyecto antes de publicarlo.
              </p>
            </div>
            <Link
              href="/sumar"
              className="rounded-full bg-accent px-[26px] py-4 text-[17px] font-semibold text-white no-underline hover:text-white"
            >
              Sumá un proyecto →
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
