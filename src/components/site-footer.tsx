import Link from "next/link";
import { LogoMark } from "./brand";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { ReopenConsentButton } from "./cookie-consent";

const PROVINCES = [...PROVINCE_SHAPES].sort((a, b) =>
  a.name.localeCompare(b.name, "es"),
);

export function SiteFooter() {
  return (
    <footer className="border-t border-line-soft bg-soft">
      <div className="mx-auto flex max-w-[1240px] flex-wrap gap-x-20 gap-y-12 px-8 pt-24">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px]">
          <Link
            href="/"
            aria-label="civictech.ar, inicio"
            className="inline-flex items-center gap-3 font-display text-2xl font-bold tracking-[-0.03em] text-ink no-underline"
          >
            <LogoMark size={44} />
            <span>
              civictech
              <span className="mx-px inline-block size-[7px] rounded-full bg-accent align-middle" />
              ar
            </span>
          </Link>
          <p className="m-0 max-w-[38ch] text-base leading-[1.55] text-muted">
            El mapa de la tecnología cívica argentina. Una iniciativa abierta:
            si falta un proyecto o hay un dato mal, avisanos.
          </p>
          <Link
            href="/sumar"
            className="self-start rounded-full bg-ink px-5 py-[13px] text-[15px] font-semibold text-white no-underline hover:text-white"
          >
            Sumá un proyecto →
          </Link>
        </div>
        <nav
          aria-label="Explorar"
          className="flex flex-[0_1_160px] flex-col gap-3 text-[15px]"
        >
          <span className="text-[13px] font-semibold text-muted">Explorar</span>
          <Link href="/#mapa" className="no-underline">
            El mapa
          </Link>
          <Link href="/#que-es" className="no-underline">
            Qué entra
          </Link>
          <Link href="/problemas" className="no-underline">
            Problemas sin resolver
          </Link>
          <Link href="/#api" className="no-underline">
            API abierta
          </Link>
          <Link href="/sumar" className="no-underline">
            Sumá un proyecto
          </Link>
        </nav>
        <div className="flex flex-[0_1_200px] flex-col gap-3 text-[15px]">
          <span className="text-[13px] font-semibold text-muted">Contacto</span>
          <a href="mailto:hola@civictech.ar" className="no-underline">
            hola@civictech.ar
          </a>
        </div>
        <div className="flex flex-[0_1_240px] flex-col gap-3 text-[15px]">
          <span className="text-[13px] font-semibold text-muted">Fuentes</span>
          <a href="https://www.naturalearthdata.com" className="no-underline">
            Natural Earth (límites provinciales)
          </a>
          <a
            href="https://www.argentina.gob.ar/mapeo-de-iniciativas"
            className="no-underline"
          >
            Mapeo nacional de ciencia ciudadana
          </a>
          <a
            href="https://app.civictech.guide/place/argentina/r/recGOU66eUAwYGXhp"
            className="no-underline"
          >
            Civic Tech Field Guide
          </a>
          <span className="text-muted">Notas de prensa de cada provincia</span>
        </div>
      </div>
      <nav
        aria-label="Provincias"
        className="mx-auto max-w-[1240px] px-8 pt-14"
      >
        <span className="text-[13px] font-semibold text-muted">
          Tecnología cívica por provincia
        </span>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-[15px]">
          {PROVINCES.map((p) => (
            <li key={p.id}>
              <Link href={`/provincia/${p.id}`} className="no-underline">
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mx-auto max-w-[1240px] overflow-hidden px-8">
        <p
          aria-hidden="true"
          className="mt-14 mb-12 font-display text-[clamp(56px,11.5vw,164px)] leading-[0.9] font-bold tracking-[-0.06em] whitespace-nowrap text-ink"
        >
          civictech
          <span className="mx-[0.04em] inline-block size-[0.16em] rounded-full bg-accent align-middle" />
          ar
        </p>
      </div>
      <div className="border-t border-[#e3e6ea]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-x-6 gap-y-2 px-8 py-5 text-sm text-muted">
          <span>Hecho en Santa Fe, para toda la Argentina.</span>
          <nav
            aria-label="Legales"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link href="/legales#terminos" className="no-underline">
              Términos
            </Link>
            <Link href="/legales#privacidad" className="no-underline">
              Privacidad
            </Link>
            <Link href="/legales#cookies" className="no-underline">
              Cookies
            </Link>
            <ReopenConsentButton />
            <span>© 2026 civictech.ar</span>
          </nav>
        </div>
      </div>
    </footer>
  );
}
