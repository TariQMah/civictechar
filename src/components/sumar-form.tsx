"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { type ProjectInput, submitProject } from "@/app/actions";
import { HELP_OPTIONS, TEMAS, TIPOS, type Tipo } from "@/lib/types";
import { Kicker } from "./brand";
import { Turnstile, turnstileToken } from "./turnstile";

type Province = { id: string; name: string };
const NATIONAL = "__pais";
const ESTADOS = ["Activo", "Prototipo", "Pausado", "Archivado"] as const;

const blank = () => ({
  name: "",
  url: "",
  description: "",
  province: "santa-fe",
  place: "",
  tema: "Reclamos",
  tipo: "Vecinos" as Tipo,
  status: "Activo" as (typeof ESTADOS)[number],
  help: [] as string[],
  open_data: false,
  oss: false,
  repo: "",
  role: "autor" as "autor" | "conocido",
  submitter: "",
  email: "",
});

function Pill({
  on,
  onClick,
  children,
  soft = false,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  soft?: boolean;
}) {
  const onCls = soft
    ? "border-accent bg-accent-soft text-accent"
    : "border-ink bg-ink text-white";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-[15px] text-sm font-medium ${
        on ? onCls : "border-field bg-white text-ink"
      }`}
    >
      {children}
    </button>
  );
}

export function SumarForm({ provinces }: { provinces: Province[] }) {
  const [f, setF] = useState(blank);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false); // check verde antes de la pantalla de gracias
  const [pending, start] = useTransition();
  const set = <K extends keyof ReturnType<typeof blank>>(
    k: K,
    v: ReturnType<typeof blank>[K],
  ) => {
    setF((prev) => ({ ...prev, [k]: v }));
    setError("");
  };
  const provName =
    f.province === NATIONAL
      ? "todo el país"
      : (provinces.find((p) => p.id === f.province)?.name ?? "");
  const t = TIPOS[f.tipo];

  if (sent)
    return (
      <main className="mx-auto flex max-w-[720px] flex-col items-center px-8 pt-[110px] pb-[140px] text-center">
        <span className="grid size-16 place-items-center rounded-full bg-accent">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h1 className="mt-7 font-display text-5xl leading-[1.02] font-bold tracking-[-0.035em]">
          ¡Gracias por sumar {f.name}!
        </h1>
        <p className="mt-4 max-w-[44ch] text-lg leading-[1.55] text-muted">
          Lo revisamos y te escribimos a <b className="text-ink">{f.email}</b>{" "}
          cuando aparezca en el mapa de {provName}.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-ink px-6 py-[15px] font-semibold text-white no-underline hover:text-white"
          >
            Volver al mapa
          </Link>
          <button
            type="button"
            onClick={() => {
              setF(blank());
              setSent(false);
            }}
            className="min-h-[52px] cursor-pointer rounded-full border-[1.5px] border-ink bg-white px-6 font-semibold text-ink"
          >
            Sumar otro
          </button>
        </div>
      </main>
    );

  const badges = [
    ...(f.open_data ? ["Datos abiertos"] : []),
    ...(f.oss ? ["Código abierto"] : []),
    ...(f.role === "autor" ? ["Cargado por su autor"] : []),
  ];

  return (
    <main className="mx-auto max-w-[1240px] px-8 pt-[104px] pb-32">
      <Kicker>Sumá un proyecto</Kicker>
      <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,56px)] leading-none font-bold tracking-[-0.04em]">
        ¿Hiciste algo para tu ciudad?
      </h1>
      <p className="mt-[18px] max-w-[54ch] text-lg leading-[1.55] text-muted">
        También podés sumar un proyecto que conozcas aunque no sea tuyo.
        Revisamos cada uno antes de ponerlo en el mapa.
      </p>

      <div className="mt-16 flex flex-col items-start gap-20 min-[1000px]:flex-row">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const token = turnstileToken(e.currentTarget);
            const input: ProjectInput = {
              name: f.name,
              url: f.url,
              description: f.description,
              province_id: f.province === NATIONAL ? null : f.province,
              place: f.place,
              tema: f.tema,
              tipo: f.tipo,
              status: f.status,
              help_wanted: f.help,
              open_data: f.open_data,
              repo_url: f.oss ? f.repo : "",
              role: f.role,
              submitter_name: f.submitter,
              email: f.email,
            };
            start(async () => {
              const r = await submitProject(input, token);
              if (r.ok) {
                setDone(true);
                const reduce = matchMedia(
                  "(prefers-reduced-motion: reduce)",
                ).matches;
                setTimeout(
                  () => {
                    setSent(true);
                    setDone(false);
                  },
                  reduce ? 0 : 900,
                );
              } else setError(r.error);
            });
          }}
          className="flex min-w-0 flex-[1_1_600px] flex-col gap-14"
        >
          <fieldset className="m-0 flex flex-col gap-6 border-0 p-0">
            <legend className="mb-[18px] p-0 font-display text-[22px] font-bold">
              El proyecto
            </legend>
            <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
              <label className="label">
                Nombre
                <input
                  value={f.name}
                  onChange={(e) => set("name", e.target.value)}
                  maxLength={50}
                  placeholder="Cota Cero"
                  className="field"
                />
              </label>
              <label className="label">
                Link
                <input
                  value={f.url}
                  onChange={(e) => set("url", e.target.value)}
                  inputMode="url"
                  placeholder="cotacerosf.com"
                  className="field"
                />
              </label>
            </div>
            <label className="label">
              <span>
                ¿Qué problema resuelve?{" "}
                <span className="font-normal text-muted">
                  Una o dos líneas, en criollo.
                </span>
              </span>
              <textarea
                value={f.description}
                onChange={(e) => set("description", e.target.value)}
                maxLength={160}
                rows={3}
                placeholder="Reportás un bache en 30 segundos y queda en un mapa público."
                className="field"
              />
              <span className="self-end text-[13px] font-normal text-muted">
                {160 - f.description.length} caracteres disponibles
              </span>
            </label>
            <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-3">
              <label className="label">
                Provincia
                <select
                  value={f.province}
                  onChange={(e) => set("province", e.target.value)}
                  className="field"
                >
                  {provinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                  <option value={NATIONAL}>Todo el país</option>
                </select>
              </label>
              <label className="label">
                Ciudad o zona
                <input
                  value={f.place}
                  onChange={(e) => set("place", e.target.value)}
                  placeholder="Santa Fe"
                  className="field"
                />
              </label>
              <label className="label">
                Tema
                <select
                  value={f.tema}
                  onChange={(e) => set("tema", e.target.value)}
                  className="field"
                >
                  {TEMAS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-sm font-medium text-body">
                ¿Quién lo hace?
              </span>
              <div
                role="group"
                aria-label="Quién lo hace"
                className="flex flex-wrap gap-2"
              >
                {(Object.keys(TIPOS) as Tipo[]).map((x) => (
                  <Pill
                    key={x}
                    on={f.tipo === x}
                    onClick={() => set("tipo", x)}
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{ background: TIPOS[x].dot }}
                    />
                    {x}
                  </Pill>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-sm font-medium text-body">Estado</span>
              <div
                role="group"
                aria-label="Estado"
                className="flex flex-wrap gap-2"
              >
                {ESTADOS.map((x) => (
                  <Pill
                    key={x}
                    on={f.status === x}
                    onClick={() => set("status", x)}
                  >
                    {x}
                  </Pill>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-sm font-medium text-body">
                ¿Buscan ayuda?{" "}
                <span className="font-normal text-muted">
                  Elegí lo que necesitan, si necesitan algo.
                </span>
              </span>
              <div
                role="group"
                aria-label="Buscan ayuda"
                className="flex flex-wrap gap-2"
              >
                {HELP_OPTIONS.map((h) => {
                  const on = f.help.includes(h);
                  return (
                    <Pill
                      key={h}
                      soft
                      on={on}
                      onClick={() =>
                        set(
                          "help",
                          on ? f.help.filter((x) => x !== h) : [...f.help, h],
                        )
                      }
                    >
                      {h}
                    </Pill>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap gap-x-7 gap-y-3">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-body">
                <input
                  type="checkbox"
                  checked={f.open_data}
                  onChange={(e) => set("open_data", e.target.checked)}
                  className="m-0 size-5 accent-ink"
                />
                Usa datos abiertos o públicos
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-body">
                <input
                  type="checkbox"
                  checked={f.oss}
                  onChange={(e) => set("oss", e.target.checked)}
                  className="m-0 size-5 accent-ink"
                />
                El código es abierto
              </label>
            </div>
            {f.oss && (
              <label className="label">
                Repositorio
                <input
                  value={f.repo}
                  onChange={(e) => set("repo", e.target.value)}
                  inputMode="url"
                  placeholder="github.com/usuario/proyecto"
                  className="field"
                />
              </label>
            )}
          </fieldset>

          <fieldset className="m-0 flex flex-col gap-6 border-0 p-0">
            <legend className="mb-[18px] p-0 font-display text-[22px] font-bold">
              Quién lo carga
            </legend>
            <div
              role="group"
              aria-label="Tu relación con el proyecto"
              className="flex flex-wrap gap-2"
            >
              <Pill
                on={f.role === "autor"}
                onClick={() => set("role", "autor")}
              >
                Lo hice yo
              </Pill>
              <Pill
                on={f.role === "conocido"}
                onClick={() => set("role", "conocido")}
              >
                Lo conozco
              </Pill>
            </div>
            <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
              <label className="label">
                Tu nombre
                <input
                  value={f.submitter}
                  onChange={(e) => set("submitter", e.target.value)}
                  placeholder="Nombre y apellido"
                  className="field"
                />
              </label>
              <label className="label">
                Tu email
                <input
                  type="email"
                  value={f.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="vos@mail.com"
                  className="field"
                />
              </label>
            </div>
            <Turnstile />
          </fieldset>

          {error && (
            <p
              role="alert"
              className="m-0 rounded-[14px] bg-[#fef2f2] px-4 py-3.5 text-[15px] font-medium text-[#991b1b]"
            >
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {done ? (
              <span
                role="status"
                aria-label="Enviado"
                className="submit-done grid size-[52px] place-items-center rounded-full bg-[#16a34a]"
              >
                <svg
                  className="draw-check"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            ) : (
              <button
                type="submit"
                disabled={pending}
                className="min-h-[52px] cursor-pointer rounded-full border-0 bg-accent px-7 text-base font-semibold text-white disabled:opacity-60"
              >
                {pending ? "Enviando…" : "Sumar al mapa →"}
              </button>
            )}
            <span className="text-sm text-muted">
              No publicamos tu email. Al enviarlo aceptás los{" "}
              <Link href="/legales#terminos" className="text-muted">
                términos
              </Link>{" "}
              y la{" "}
              <Link href="/legales#privacidad" className="text-muted">
                política de privacidad
              </Link>
              .
            </span>
          </div>
        </form>

        <aside
          aria-label="Vista previa"
          className="box-border w-full flex-none rounded-[28px] bg-soft p-[26px] min-[1000px]:sticky min-[1000px]:top-6 min-[1000px]:w-[420px]"
        >
          <p className="mb-4 text-sm font-semibold text-muted">
            Así se va a ver en el mapa
          </p>
          <article className="flex flex-col gap-2 rounded-[20px] border border-line bg-white p-5">
            <div className="flex items-center justify-between gap-2.5">
              <span
                className="rounded-full px-2.5 py-[5px] text-xs font-semibold whitespace-nowrap"
                style={{ color: t.ink, background: t.tint }}
              >
                {f.tipo}
              </span>
              <span className="truncate text-xs text-muted">
                {(f.place ? f.place + ", " : "") +
                  (f.province === NATIONAL ? "Todo el país" : provName)}
              </span>
            </div>
            <h3 className="mt-1 font-display text-[21px] leading-[1.15] font-bold tracking-[-0.02em]">
              {f.name || "Tu proyecto"}
            </h3>
            <p className="m-0 text-[15px] leading-[1.5] text-muted">
              {f.description || "Una o dos líneas sobre qué problema resuelve."}
            </p>
            {badges.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {badges.map((b) => (
                  <span
                    key={b}
                    className="rounded-full bg-[#f3f4f6] px-[9px] py-1 text-xs font-medium text-body"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}
            {f.help.length > 0 && (
              <div className="rounded-xl bg-accent-soft px-3 py-2.5 text-[13px] text-ink">
                <b className="font-semibold">Buscan ayuda:</b>{" "}
                {f.help.join(", ")}
              </div>
            )}
            <div className="mt-1 flex items-center justify-between gap-2.5 border-t border-[#f0f1f3] pt-3">
              <span className="text-[13px] text-muted">
                {f.tema} · {f.status}
              </span>
              <span className="text-[13px] font-semibold">Visitar ↗</span>
            </div>
          </article>
          <p className="mt-[18px] text-sm leading-[1.5] text-muted">
            Se actualiza mientras escribís. Cuando lo publiquemos, la provincia
            se pinta en el mapa.
          </p>
        </aside>
      </div>
    </main>
  );
}
