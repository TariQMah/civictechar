"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toggleLike } from "@/app/actions";
import { PROVINCE_SHAPES } from "@/lib/geo";
import {
  type Portal,
  type Project,
  TIPOS,
  normalize,
  plural,
} from "@/lib/types";
import { loadVoter, markVoter } from "@/lib/voter";
import { ProjectCard } from "./project-card";

const RAMP = (c: number) =>
  c === 0 ? "#e4e7ec" : c <= 2 ? "#bcd0fb" : c <= 5 ? "#7ea2f5" : "#3e6ee8";
const RAMP_UP: Record<string, string> = {
  "#e4e7ec": "#d3d9e2",
  "#bcd0fb": "#a3bdf8",
  "#7ea2f5": "#6189f0",
  "#3e6ee8": "#2f5bd3",
};
const ACCENT = "#1d4ed8";
const ALL = "todas";

type Toggle = "activos" | "codigo" | "ayuda";
const TOGGLES: [Toggle, string, (p: Project) => boolean][] = [
  ["activos", "Solo activos", (p) => p.status === "Activo"],
  ["codigo", "Código abierto", (p) => !!p.repo_url],
  ["ayuda", "Buscan ayuda", (p) => p.help_wanted.length > 0],
];

const selectCls =
  "h-[50px] w-full rounded-[14px] border-[1.5px] border-line bg-white px-3.5 text-base text-ink box-border";
const labelCls =
  "flex min-w-0 flex-col gap-2 text-[13px] font-medium text-muted";

export function Explorer({
  projects,
  portals,
  initialProvince = ALL,
}: {
  projects: Project[];
  portals: Portal[];
  initialProvince?: string;
}) {
  const [sel, setSel] = useState(initialProvince);
  const [hover, setHover] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [tema, setTema] = useState("todos");
  const [tipo, setTipo] = useState("Todos");
  const [who, setWho] = useState("");
  const [fl, setFl] = useState<Partial<Record<Toggle, boolean>>>({});
  const [liked, setLiked] = useState<Record<string, true>>({});
  const [likedAtLoad, setLikedAtLoad] = useState<Record<string, true>>({});
  const [, startTransition] = useTransition();
  // Animación de entrada del mapa: "done" en el servidor (se ve completo sin JS),
  // "pre" escondido hasta que entra en pantalla, "in" mientras se arma.
  const [mapPhase, setMapPhase] = useState<"pre" | "in" | "done">("done");
  const mapRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = mapRef.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setMapPhase("in");
        timer = window.setTimeout(() => setMapPhase("done"), 2200);
      },
      { threshold: 0.25 },
    );
    // Solo si todavía no está a la vista: si ya se ve, no lo escondemos.
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight) {
      setMapPhase("pre");
      io.observe(el);
    }
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const v = loadVoter();
    // Estado que solo existe en el navegador: se lee una vez al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLiked(v.likes);
    setLikedAtLoad(v.likes);
  }, []);

  const located = useMemo(
    () => projects.filter((p) => p.province_id),
    [projects],
  );
  // Orden de norte a sur para que el mapa se arme de arriba hacia abajo.
  const northToSouth = useMemo(() => {
    const top = (d: string) =>
      Math.min(
        ...Array.from(d.matchAll(/[\d.]+,([\d.]+)/g), (m) => Number(m[1])),
      );
    const ids = [...PROVINCE_SHAPES]
      .sort((a, b) => top(a.d) - top(b.d))
      .map((p) => p.id);
    return (id: string) => ids.indexOf(id);
  }, []);
  const national = useMemo(
    () => projects.filter((p) => p.is_national),
    [projects],
  );
  const count = useMemo(() => {
    const m: Record<string, number> = {};
    located.forEach((p) => (m[p.province_id!] = (m[p.province_id!] || 0) + 1));
    return (id: string) => m[id] || 0;
  }, [located]);
  const nameOf = (id: string) =>
    PROVINCE_SHAPES.find((p) => p.id === id)?.name ?? "Toda la Argentina";

  const pickProvince = (id: string, keepWho = false) => {
    setSel(id);
    setTipo("Todos");
    if (!keepWho) setWho("");
    // Link compartible sin recargar la página.
    window.history.replaceState(
      null,
      "",
      id === ALL ? "/#mapa" : `/provincia/${id}`,
    );
  };

  // Las provincias del mapa son links reales (los buscadores los siguen), pero el clic común filtra sin recargar.
  // Con Ctrl/Cmd/Shift o botón del medio se deja que el navegador abra el link.
  const onMapClick = (e: React.MouseEvent, id: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    pickProvince(sel === id ? ALL : id);
  };

  const qn = normalize(q.trim());
  const inSel = located.filter(
    (p) =>
      (sel === ALL || p.province_id === sel) &&
      (tema === "todos" || p.tema === tema) &&
      (!who || p.maker === who) &&
      (!qn ||
        normalize(
          [p.name, p.tema, p.maker, p.place, p.description].join(" "),
        ).includes(qn)),
  );
  const tipos = [
    "Todos",
    ...Object.keys(TIPOS).filter((t) => inSel.some((p) => p.tipo === t)),
  ];
  const tsel = tipos.includes(tipo) ? tipo : "Todos";
  const byTipo = inSel.filter((p) => tsel === "Todos" || p.tipo === tsel);
  const shown = byTipo.filter((p) =>
    TOGGLES.every(([k, , f]) => !fl[k] || f(p)),
  );
  const temas = Array.from(
    new Set(located.map((p) => p.tema).filter(Boolean) as string[]),
  ).sort((a, b) => a.localeCompare(b, "es"));

  const chips = [
    ...(sel !== ALL
      ? [{ label: nameOf(sel), remove: () => pickProvince(ALL) }]
      : []),
    ...(tema !== "todos"
      ? [{ label: tema, remove: () => setTema("todos") }]
      : []),
    ...(tsel !== "Todos"
      ? [{ label: tsel, remove: () => setTipo("Todos") }]
      : []),
    ...(q.trim() ? [{ label: `“${q.trim()}”`, remove: () => setQ("") }] : []),
    ...TOGGLES.filter(([k]) => fl[k]).map(([k, label]) => ({
      label,
      remove: () => setFl({ ...fl, [k]: false }),
    })),
  ];
  // El chip se achica antes de desaparecer; con "reducir movimiento" se saca al instante.
  const [leaving, setLeaving] = useState<string[]>([]);
  const removeChip = (label: string, remove: () => void) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return remove();
    setLeaving((l) => [...l, label]);
    setTimeout(() => {
      remove();
      setLeaving((l) => l.filter((x) => x !== label));
    }, 160);
  };
  const clearAll = () => {
    pickProvince(ALL);
    setTema("todos");
    setQ("");
    setFl({});
  };

  const like = (p: Project) => {
    const on = !liked[p.id];
    const next = { ...liked };
    if (on) next[p.id] = true;
    else delete next[p.id];
    setLiked(next);
    const v = markVoter("likes", p.id, on);
    startTransition(async () => {
      await toggleLike(p.id, v.id);
    });
  };
  const likesOf = (p: Project) =>
    p.likes + (liked[p.id] ? 1 : 0) - (likedAtLoad[p.id] ? 1 : 0);

  const fillFor = (id: string) => (id === sel ? ACCENT : RAMP(count(id)));
  const shapes = PROVINCE_SHAPES.filter((p) => p.id !== "caba");
  const lifted = [sel, hover]
    .filter(
      (id, i, a): id is string =>
        !!id && id !== ALL && id !== "caba" && a.indexOf(id) === i,
    )
    .sort((a, b) => Number(a === sel) - Number(b === sel))
    .map((id) => ({
      id,
      d: PROVINCE_SHAPES.find((p) => p.id === id)!.d,
      fill: id === sel ? ACCENT : RAMP_UP[RAMP(count(id))] || "#a3bdf8",
    }));
  const hc = hover ? count(hover) : 0;
  const provPortals =
    sel === ALL ? [] : portals.filter((p) => p.province_id === sel && p.url);

  return (
    <section
      id="mapa"
      className="mx-auto max-w-[1240px] scroll-mt-6 px-8 pt-6 pb-32"
    >
      <div>
        <p className="mb-2 text-sm text-muted">
          {sel === ALL
            ? "Mostrando todo el país"
            : `${plural(inSel.length, "proyecto", "proyectos")} en la provincia`}
        </p>
        <h2
          key={sel}
          className="swap-in font-display text-[44px] leading-none font-bold tracking-[-0.03em]"
        >
          {nameOf(sel)}
        </h2>
      </div>

      <div
        role="search"
        className="mt-7 flex flex-col gap-5 rounded-3xl bg-soft p-6"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
          <label className={`${labelCls} sm:col-span-2 lg:col-span-1`}>
            Buscar
            <span className="relative block">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6b7280"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
                className="absolute top-4 left-3.5"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Nombre, tema o quién lo hace"
                className={`${selectCls} pl-[42px]`}
              />
            </span>
          </label>
          <label className={labelCls}>
            Provincia
            <select
              value={sel}
              onChange={(e) => pickProvince(e.target.value)}
              className={selectCls}
            >
              <option value={ALL}>Toda la Argentina</option>
              {[...PROVINCE_SHAPES]
                .sort((a, b) => a.name.localeCompare(b.name, "es"))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {count(p.id) ? ` (${count(p.id)})` : ""}
                  </option>
                ))}
            </select>
          </label>
          <label className={labelCls}>
            Tema
            <select
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              className={selectCls}
            >
              <option value="todos">Todos los temas</option>
              {temas.map((t) => (
                <option key={t} value={t}>
                  {t} ({located.filter((p) => p.tema === t).length})
                </option>
              ))}
            </select>
          </label>
          <label className={labelCls}>
            Quién lo hace
            <select
              value={tsel}
              onChange={(e) => setTipo(e.target.value)}
              className={selectCls}
            >
              {tipos.map((t) => (
                <option key={t} value={t}>
                  {t} (
                  {t === "Todos"
                    ? inSel.length
                    : inSel.filter((p) => p.tipo === t).length}
                  )
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4">
          <div
            role="group"
            aria-label="Filtros extra"
            className="flex flex-wrap items-center gap-x-5 gap-y-1"
          >
            {TOGGLES.map(([k, label, f]) => (
              <button
                key={k}
                type="button"
                aria-pressed={!!fl[k]}
                onClick={() => setFl({ ...fl, [k]: !fl[k] })}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-[15px] font-medium text-ink"
              >
                <span
                  className="box-border grid size-[18px] place-items-center rounded-md border-[1.5px]"
                  style={{
                    borderColor: fl[k] ? "#111827" : "#9ca3af",
                    background: fl[k] ? "#111827" : "#ffffff",
                  }}
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                {label}{" "}
                <span className="text-faint">{byTipo.filter(f).length}</span>
              </button>
            ))}
          </div>
          <span role="status" className="font-display text-[17px] font-bold">
            {plural(shown.length, "proyecto", "proyectos")}
          </span>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => removeChip(c.label, c.remove)}
              aria-label={`Quitar filtro ${c.label}`}
              className={`chip ${leaving.includes(c.label) ? "chip-out" : ""} inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-3 text-sm font-medium text-white`}
            >
              {c.label}
              <span aria-hidden="true" className="opacity-70">
                ✕
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="min-h-9 cursor-pointer border-0 bg-transparent px-2.5 text-sm font-semibold text-muted underline underline-offset-[3px]"
          >
            Limpiar todo
          </button>
        </div>
      )}

      <div className="mt-14 flex flex-col items-start gap-[72px] min-[900px]:flex-row">
        <div className="box-border w-full flex-none rounded-[28px] bg-soft px-5 pt-5 pb-4 min-[900px]:sticky min-[900px]:top-4 min-[900px]:w-[460px]">
          <div className="flex min-h-9 items-center justify-between gap-3 px-1.5">
            <span className="font-display text-[17px] font-bold">
              {hover ? nameOf(hover) : "Elegí una provincia"}
            </span>
            <span className="text-[13px] text-muted">
              {hover
                ? plural(hc, "proyecto", "proyectos")
                : "Pasá el mouse o tocá el mapa"}
            </span>
          </div>
          <svg
            ref={mapRef}
            className={`map-3d block h-auto max-h-[820px] w-full overflow-visible ${mapPhase === "done" ? "" : `map-${mapPhase}`}`}
            viewBox="0 -10 440 1010"
            role="group"
            aria-label="Mapa de Argentina por provincia. Usá también el selector de provincia."
            onMouseLeave={() => setHover(null)}
          >
            <g
              className="map-ext"
              transform="translate(0 12)"
              aria-hidden="true"
              style={{ pointerEvents: "none" }}
            >
              {shapes.map((p) => (
                <path
                  key={p.id}
                  d={p.d}
                  fill="#aab4c6"
                  stroke="#aab4c6"
                  strokeWidth={1}
                />
              ))}
            </g>
            <g
              className="map-ext"
              transform="translate(0 6)"
              aria-hidden="true"
              style={{ pointerEvents: "none" }}
            >
              {shapes.map((p) => (
                <path
                  key={p.id}
                  d={p.d}
                  fill="#c4ccda"
                  stroke="#c4ccda"
                  strokeWidth={1}
                />
              ))}
            </g>
            {shapes.map((p) => (
              <a
                key={p.id}
                href={`/provincia/${p.id}`}
                aria-label={p.name}
                tabIndex={-1}
                onClick={(e) => onMapClick(e, p.id)}
              >
                <path
                  className="map-prov"
                  d={p.d}
                  fill={fillFor(p.id)}
                  stroke="#ffffff"
                  strokeWidth={1.1}
                  strokeLinejoin="round"
                  style={
                    {
                      "--d": `${northToSouth(p.id) * 55}ms`,
                    } as React.CSSProperties
                  }
                  onMouseEnter={() => setHover(p.id)}
                />
              </a>
            ))}
            {lifted.map((l) => (
              <g key={l.id}>
                <path className="map-wall" d={l.d} fill={l.fill} />
                <path
                  className="map-lift"
                  d={l.d}
                  fill={l.fill}
                  stroke="#ffffff"
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {/* <a> común y no <Link>: está dentro del SVG y el clic no navega, solo filtra (ver onMapClick). */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/provincia/caba"
              aria-label="Ciudad de Buenos Aires"
              tabIndex={-1}
              onClick={(e) => onMapClick(e, "caba")}
            >
              <circle
                className="map-prov"
                cx={330}
                cy={334}
                r={7}
                fill={fillFor("caba")}
                stroke="#ffffff"
                strokeWidth={2}
                onMouseEnter={() => setHover("caba")}
              />
            </a>
            <text
              x={342}
              y={322}
              fontFamily="Inter, sans-serif"
              fontSize={12}
              fontWeight={600}
              fill="#111827"
            >
              CABA
            </text>
            <text
              x={352}
              y={868}
              fontFamily="Inter, sans-serif"
              fontSize={11}
              fill="#4b5563"
            >
              Islas Malvinas
            </text>
          </svg>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 px-1.5 pt-2.5 text-xs text-muted">
            {[
              ["#e4e7ec", "Sin proyectos"],
              ["#bcd0fb", "1–2"],
              ["#7ea2f5", "3–5"],
              ["#3e6ee8", "6 o más"],
            ].map(([c, l]) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-[3px]"
                  style={{ background: c }}
                />
                {l}
              </span>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-[1_1_560px]">
          {who && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-ink px-[22px] py-[18px] text-white">
              <span className="text-[15px]">
                Perfil · <b className="font-display text-lg">{who}</b> ·{" "}
                {plural(inSel.length, "proyecto", "proyectos")}
              </span>
              <button
                type="button"
                onClick={() => setWho("")}
                className="min-h-10 cursor-pointer rounded-full border-[1.5px] border-white bg-transparent px-3.5 text-sm font-semibold text-white"
              >
                Ver todos ✕
              </button>
            </div>
          )}

          {sel !== ALL && (
            <div className="mb-7 flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-[18px] border border-line px-[22px] py-5">
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <ellipse cx="12" cy="6" rx="7" ry="3" />
                  <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
                </svg>
                Datos abiertos para construir en {nameOf(sel)}:
              </span>
              {[
                ...provPortals.map((p) => ({ n: p.name, href: p.url! })),
                { n: "datos.gob.ar (Nación)", href: "https://datos.gob.ar" },
              ].map((o) => (
                <a
                  key={o.href}
                  href={o.href}
                  className="rounded-full bg-[#f3f4f6] px-3 py-1.5 text-sm font-medium no-underline"
                >
                  {o.n} ↗
                </a>
              ))}
            </div>
          )}

          {/* La key cambia con los filtros: las fichas se vuelven a montar y entran escalonadas. */}
          <div
            key={[
              sel,
              tema,
              tsel,
              qn,
              who,
              ...TOGGLES.map(([k]) => (fl[k] ? k : "")),
            ].join("|")}
            className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-7"
          >
            {shown.map((p, i) => (
              <div key={p.id} className="reveal">
                <div
                  className="card-in h-full [&>article]:h-full"
                  style={{ "--i": Math.min(i, 12) } as React.CSSProperties}
                >
                  <ProjectCard
                    p={p}
                    liked={!!liked[p.id]}
                    likes={likesOf(p)}
                    onLike={() => like(p)}
                    onPickMaker={() => {
                      setWho(p.maker!);
                      pickProvince(ALL, true);
                      setTema("todos");
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {shown.length === 0 && (
            <div className="rounded-[20px] border-[1.5px] border-dashed border-field px-7 py-10 text-center">
              <p className="m-0 font-display text-[22px] font-bold">
                Todavía no hay proyectos de {nameOf(sel)}
              </p>
              <p className="mx-auto mt-2 mb-[18px] max-w-[40ch] text-[15px] text-muted">
                ¿Conocés uno? Un mapa, una alerta, un archivo o una herramienta
                hecha para la provincia.
              </p>
              <Link
                href="/sumar"
                className="inline-flex rounded-full bg-accent px-5 py-[13px] font-semibold text-white no-underline hover:text-white"
              >
                Sumá el primero
              </Link>
            </div>
          )}

          <div className="mt-[72px]">
            <h3 className="mb-1 font-display text-[22px] font-bold">
              En todo el país
            </h3>
            <p className="mb-4 text-[15px] text-muted">
              Proyectos de alcance nacional en los que podés participar desde
              cualquier provincia. Los que tienen base en Buenos Aires también
              aparecen en CABA.
            </p>
            <div className="flex flex-wrap gap-2">
              {national.map((p) => {
                const inner = (
                  <>
                    <span
                      className="size-2 rounded-full"
                      style={{ background: TIPOS["Ciencia ciudadana"].dot }}
                    />
                    {p.name}
                    {p.tema && (
                      <span className="font-normal text-muted">· {p.tema}</span>
                    )}
                  </>
                );
                return (
                  <Link
                    key={p.id}
                    href={`/proyecto/${p.slug}`}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-2 text-sm font-medium no-underline"
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>
          </div>
          <p className="mt-7 max-w-[70ch] text-[13px] text-muted">
            Primera carga armada a partir de notas de prensa de todo el país,
            del mapeo nacional de ciencia ciudadana y del Civic Tech Field
            Guide. Falta verificar los datos uno por uno.
          </p>
        </div>
      </div>
    </section>
  );
}
