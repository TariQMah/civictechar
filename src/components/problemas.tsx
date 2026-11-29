"use client";

import { useEffect, useState, useTransition } from "react";
import { submitProblem, toggleProblem } from "@/app/actions";
import type { Problem, Province } from "@/lib/types";
import { loadVoter, markVoter } from "@/lib/voter";
import { Turnstile, turnstileToken } from "./turnstile";

type Marks = { votes: Record<string, true>; takes: Record<string, true> };

export function Problemas({
  problems,
  provinces,
}: {
  problems: Problem[];
  provinces: Province[];
}) {
  const [fProv, setFProv] = useState("todas");
  const [order, setOrder] = useState<"votos" | "nuevos">("votos");
  const [mine, setMine] = useState<Marks>({ votes: {}, takes: {} });
  const [atLoad, setAtLoad] = useState<Marks>({ votes: {}, takes: {} });
  const [f, setF] = useState({
    title: "",
    description: "",
    province_id: "santa-fe",
    city: "",
  });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    const v = loadVoter();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMine({ votes: v.votes, takes: v.takes });
    setAtLoad({ votes: v.votes, takes: v.takes });
  }, []);

  const toggle = (kind: "votes" | "takes", id: string) => {
    const on = !mine[kind][id];
    const next = { ...mine[kind] };
    if (on) next[id] = true;
    else delete next[id];
    setMine({ ...mine, [kind]: next });
    const v = markVoter(kind, id, on);
    start(async () => {
      await toggleProblem(kind === "votes" ? "vote" : "take", id, v.id);
    });
  };
  const delta = (kind: "votes" | "takes", id: string) =>
    (mine[kind][id] ? 1 : 0) - (atLoad[kind][id] ? 1 : 0);

  const fProvName = provinces.find((p) => p.id === fProv)?.name;
  const rows = problems
    .filter((x) => fProv === "todas" || x.province_id === fProv)
    .map((x) => ({
      ...x,
      votes: x.votes + delta("votes", x.id),
      takers: x.takers + delta("takes", x.id),
    }))
    .sort((a, b) =>
      order === "votos"
        ? b.votes - a.votes
        : (b.published_at || "").localeCompare(a.published_at || ""),
    );

  const selCls = "field !min-h-[46px] !rounded-xl !py-2.5";

  return (
    <div className="mt-[72px] flex flex-col items-start gap-[72px] min-[900px]:flex-row">
      <div className="min-w-0 flex-[1_1_600px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="m-0 text-[15px] text-muted">
            {rows.length === 1 ? "1 problema" : `${rows.length} problemas`}
            {fProv === "todas" ? " en todo el país" : ` en ${fProvName}`}
          </p>
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
              Provincia
              <select
                value={fProv}
                onChange={(e) => setFProv(e.target.value)}
                className={`${selCls} min-w-[220px]`}
              >
                <option value="todas">Todas</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
              Ordenar
              <select
                value={order}
                onChange={(e) => setOrder(e.target.value as "votos" | "nuevos")}
                className={selCls}
              >
                <option value="votos">Más pedidos</option>
                <option value="nuevos">Más nuevos</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-5">
          {rows.map((x) => {
            const voted = !!mine.votes[x.id];
            const took = !!mine.takes[x.id];
            return (
              <article
                key={x.id}
                className="card-hover flex items-start gap-6 rounded-3xl border border-line bg-white p-7"
              >
                <button
                  type="button"
                  onClick={() => toggle("votes", x.id)}
                  aria-pressed={voted}
                  aria-label="A mí también me pasa"
                  className={`pop flex min-h-[92px] w-[76px] flex-none cursor-pointer flex-col items-center justify-center gap-1 rounded-[18px] border-[1.5px] ${
                    voted
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-field bg-white text-ink"
                  }`}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 15l6-6 6 6" />
                  </svg>
                  <span className="pop-num font-display text-xl leading-none font-bold">
                    {x.votes}
                  </span>
                  <span className="text-[11px] font-medium">a mí también</span>
                </button>
                <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {x.tema && (
                      <span className="rounded-full bg-[#f3f4f6] px-2.5 py-[5px] text-xs font-semibold text-body">
                        {x.tema}
                      </span>
                    )}
                    <span className="text-[13px] text-muted">
                      {x.city ? `${x.city}, ` : ""}
                      {x.province_name}
                    </span>
                  </div>
                  <h2 className="m-0 font-display text-[22px] leading-[1.2] font-bold tracking-[-0.02em]">
                    {x.title}
                  </h2>
                  <p className="m-0 text-[15px] leading-[1.65] text-muted">
                    {x.description}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0f1f3] pt-3.5">
                    <span className="text-[13px] text-muted">
                      {x.takers === 0
                        ? "Nadie lo está encarando todavía"
                        : x.takers === 1
                          ? "1 persona lo está encarando"
                          : `${x.takers} personas lo están encarando`}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggle("takes", x.id)}
                      aria-pressed={took}
                      className={`min-h-[42px] cursor-pointer rounded-full border-[1.5px] border-ink px-4 text-sm font-semibold ${
                        took ? "bg-ink text-white" : "bg-white text-ink"
                      }`}
                    >
                      {took ? "Lo estás encarando ✓" : "Yo lo encaro"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {rows.length === 0 && (
          <div className="mt-8 rounded-[20px] border-[1.5px] border-dashed border-field px-7 py-10 text-center">
            <p className="m-0 font-display text-[22px] font-bold">
              Todavía nadie contó un problema de {fProvName}
            </p>
            <p className="mx-auto mt-2 max-w-[40ch] text-[15px] text-muted">
              Sé el primero: usá el formulario de al lado.
            </p>
          </div>
        )}
      </div>

      <aside className="box-border w-full flex-none rounded-[28px] bg-soft p-8 min-[900px]:sticky min-[900px]:top-6 min-[900px]:w-[400px]">
        {sent ? (
          <div className="flex flex-col gap-3.5">
            <h2 className="m-0 font-display text-[26px] font-bold">
              ¡Gracias!
            </h2>
            <p className="m-0 text-[15px] leading-[1.6] text-muted">
              Lo revisamos y en uno o dos días aparece en la lista. Después
              compartilo para que más vecinos digan “a mí también”.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="min-h-[46px] cursor-pointer rounded-full border-[1.5px] border-ink bg-white text-[15px] font-semibold text-ink"
            >
              Contar otro
            </button>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const token = turnstileToken(e.currentTarget);
              start(async () => {
                const r = await submitProblem(f, token);
                if (r.ok) {
                  setSent(true);
                  setF({
                    title: "",
                    description: "",
                    province_id: f.province_id,
                    city: "",
                  });
                } else setError(r.error);
              });
            }}
            className="flex flex-col gap-[18px]"
          >
            <h2 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em]">
              Contá un problema
            </h2>
            <label className="label">
              ¿Qué te gustaría que exista?
              <input
                value={f.title}
                onChange={(e) => (
                  setF({ ...f, title: e.target.value }),
                  setError("")
                )}
                maxLength={80}
                placeholder="Saber cuándo pasa el colectivo"
                className="field"
              />
            </label>
            <label className="label">
              Contalo en dos líneas
              <textarea
                value={f.description}
                onChange={(e) => (
                  setF({ ...f, description: e.target.value }),
                  setError("")
                )}
                maxLength={200}
                rows={3}
                placeholder="Los horarios cambian y nadie avisa…"
                className="field"
              />
            </label>
            <label className="label">
              Provincia
              <select
                value={f.province_id}
                onChange={(e) => setF({ ...f, province_id: e.target.value })}
                className="field"
              >
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="label">
              Ciudad
              <input
                value={f.city}
                onChange={(e) => setF({ ...f, city: e.target.value })}
                placeholder="Tu ciudad"
                className="field"
              />
            </label>
            <Turnstile />
            {error && (
              <p
                role="alert"
                className="m-0 rounded-xl bg-[#fef2f2] px-3.5 py-3 text-sm font-medium text-[#991b1b]"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="min-h-[50px] cursor-pointer rounded-full border-0 bg-accent text-base font-semibold text-white disabled:opacity-60"
            >
              {pending ? "Enviando…" : "Enviar problema"}
            </button>
            <p className="m-0 text-[13px] text-muted">
              No pedimos tu nombre. Lo revisamos antes de publicarlo.
            </p>
          </form>
        )}
      </aside>
    </div>
  );
}
