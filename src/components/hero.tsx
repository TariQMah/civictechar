import Link from "next/link";
import { CountUp } from "./count-up";

/** Ciudades con proyectos en el mapa. La última repite la primera para que el loop no salte. */
const CITIES = [
  "Santa Fe",
  "Rosario",
  "Córdoba",
  "Jujuy",
  "Mendoza",
  "Neuquén",
  "Ushuaia",
  "Posadas",
  "Santa Fe",
];

type Stat = { value: React.ReactNode; label: string };

function Stats({ items }: { items: Stat[] }) {
  return (
    <div className="mt-20 flex flex-wrap gap-8">
      {items.map((s) => (
        <div
          key={s.label}
          className="flex-[1_1_220px] border-t-[1.5px] border-ink pt-7"
        >
          <p className="m-0 font-display text-[56px] leading-none font-bold tracking-[-0.04em]">
            {s.value}
          </p>
          <p className="mt-2.5 text-[15px] text-muted">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function Actions() {
  return (
    <div className="mt-10 flex flex-wrap gap-3">
      <Link
        href="#mapa"
        className="rounded-full bg-accent px-[26px] py-[17px] text-[17px] font-semibold text-white no-underline hover:text-white"
      >
        Explorar el mapa →
      </Link>
      <Link
        href="/sumar"
        className="rounded-full border-[1.5px] border-ink px-6 py-[15.5px] text-[17px] font-semibold text-ink no-underline"
      >
        Sumá un proyecto
      </Link>
    </div>
  );
}

const h1 =
  "m-0 font-display text-[clamp(52px,10.5vw,124px)] leading-none font-bold tracking-[-0.055em]";

/** Hero de la home: tipografía grande y la ciudad que va rotando. */
export function HeroNational({
  total,
  provsWith,
  national,
}: {
  total: number;
  provsWith: number;
  national: number;
}) {
  return (
    <section id="top" className="mx-auto max-w-[1240px] px-8 pt-[104px] pb-24">
      <p className="mb-7 text-[15px] font-medium text-muted">
        El mapa de la tecnología cívica argentina
      </p>
      <h1 className={h1} aria-label="Lo que la gente construye para tu ciudad">
        <span aria-hidden="true">
          Lo que la gente
          <br />
          construye para
          <br />
        </span>
        <span aria-hidden="true" className="hero-roll text-accent">
          <span>
            {CITIES.map((c, i) => (
              <b key={i}>{c}.</b>
            ))}
          </span>
        </span>
      </h1>
      <Actions />
      <Stats
        items={[
          { value: <CountUp to={total} />, label: "proyectos en el mapa" },
          {
            value: (
              <>
                <CountUp to={provsWith} />
                <span className="text-[#9ca3af]">/24</span>
              </>
            ),
            label: "provincias con proyectos",
          },
          {
            value: <CountUp to={national} />,
            label: "para participar desde todo el país",
          },
        ]}
      />
    </section>
  );
}

/** Misma estética para /provincia/[id], con la provincia fija en lugar de la ciudad que rota. */
export function HeroProvince({
  name,
  count,
  national,
}: {
  name: string;
  count: number;
  national: number;
}) {
  return (
    <section id="top" className="mx-auto max-w-[1240px] px-8 pt-[104px] pb-24">
      <p className="mb-7 text-[15px] font-medium text-muted">
        El mapa de la tecnología cívica argentina
      </p>
      <h1 className={h1}>
        Tecnología cívica
        <br />
        en <span className="text-accent">{name}.</span>
      </h1>
      <p className="mt-8 max-w-[56ch] text-[19px] leading-[1.65] text-muted">
        {count > 0
          ? `Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de ${name}. Filtralos por tema o por quién los hace.`
          : `Todavía no tenemos proyectos de ${name} en el mapa. Si conocés un mapa, una alerta o una herramienta hecha para la provincia, sumala.`}
      </p>
      <Actions />
      <Stats
        items={[
          {
            value: <CountUp to={count} />,
            label: `${count === 1 ? "proyecto" : "proyectos"} en ${name}`,
          },
          {
            value: <CountUp to={national} />,
            label: "para participar desde todo el país",
          },
        ]}
      />
    </section>
  );
}
