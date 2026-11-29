import Link from "next/link";
import { type Lang, i18n } from "@/lib/i18n";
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

function Actions({ lang }: { lang: Lang }) {
  const { t, href } = i18n(lang);
  return (
    <div className="mt-10 flex flex-wrap gap-3">
      <Link
        href="#mapa"
        className="rounded-full bg-accent px-6.5 py-4.25 text-[17px] font-semibold text-on-accent no-underline hover:text-on-accent"
      >
        {t.hero.explore}
      </Link>
      <Link
        href={href("/sumar")}
        className="rounded-full border-[1.5px] border-ink px-6 py-[15.5px] text-[17px] font-semibold text-ink no-underline"
      >
        {t.common.sumarCta}
      </Link>
    </div>
  );
}

const h1 =
  "m-0 font-display text-[clamp(52px,10.5vw,124px)] leading-none font-bold tracking-[-0.055em]";

/** Hero de la home: tipografía grande y la ciudad que va rotando. */
export function HeroNational({
  lang,
  total,
  provsWith,
  national,
}: {
  lang: Lang;
  total: number;
  provsWith: number;
  national: number;
}) {
  const { t } = i18n(lang);
  return (
    <section id="top" className="mx-auto max-w-310 px-8 pt-26 pb-24">
      <p className="mb-7 text-[15px] font-medium text-muted">{t.hero.kicker}</p>
      <h1 className={h1} aria-label={t.hero.titleLabel}>
        <span aria-hidden="true">
          {t.hero.titleA}
          <br />
          {t.hero.titleB}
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
      <Actions lang={lang} />
      <Stats
        items={[
          { value: <CountUp to={total} />, label: t.hero.statProjects },
          {
            value: (
              <>
                <CountUp to={provsWith} />
                <span className="text-[#9ca3af]">/24</span>
              </>
            ),
            label: t.hero.statProvinces,
          },
          {
            value: <CountUp to={national} />,
            label: t.hero.statNational,
          },
        ]}
      />
    </section>
  );
}

/** Misma estética para /provincia/[id], con la provincia fija en lugar de la ciudad que rota. */
export function HeroProvince({
  lang,
  name,
  count,
  national,
  share,
}: {
  lang: Lang;
  name: string;
  count: number;
  national: number;
  share?: React.ReactNode;
}) {
  const { t } = i18n(lang);
  return (
    <section id="top" className="mx-auto max-w-310 px-8 pt-26 pb-24">
      <p className="mb-7 text-[15px] font-medium text-muted">{t.hero.kicker}</p>
      <h1 className={h1}>
        {t.hero.provTitleA}
        <br />
        {t.hero.provTitleB} <span className="text-accent">{name}.</span>
      </h1>
      <p className="mt-8 max-w-[56ch] text-[19px] leading-[1.65] text-muted">
        {count > 0 ? t.hero.provText(name) : t.hero.provEmpty(name)}
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <Actions lang={lang} />
        {share}
      </div>
      <Stats
        items={[
          {
            value: <CountUp to={count} />,
            label: t.hero.provStat(count, name),
          },
          {
            value: <CountUp to={national} />,
            label: t.hero.statNational,
          },
        ]}
      />
    </section>
  );
}
