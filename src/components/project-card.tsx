"use client";

import Link from "next/link";
import {
  estadoLabel,
  helpLabel,
  shortMonthL,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import { ESTADOS, type Project, TIPOS } from "@/lib/types";
import { useI18n } from "./i18n-provider";

const DB_ICON = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <ellipse cx="12" cy="6" rx="7" ry="3" />
    <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
  </svg>
);

export function ProjectCard({
  p,
  liked,
  likes,
  onLike,
  onPickMaker,
}: {
  p: Project;
  liked: boolean;
  likes: number;
  onLike: () => void;
  onPickMaker?: () => void;
}) {
  const { lang, t: tr, href } = useI18n();
  const t = p.tipo
    ? TIPOS[p.tipo]
    : { ink: "#374151", tint: "#f3f4f6", dot: "#9ca3af" };
  return (
    <article className="card-hover relative flex flex-col gap-3 rounded-3xl border border-line bg-surface p-7">
      <span
        aria-hidden="true"
        className="card-bar"
        style={{ background: t.dot }}
      />
      <div className="flex items-center justify-between gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.25 text-xs font-semibold whitespace-nowrap"
          style={{ color: t.ink, background: t.tint }}
        >
          <span
            aria-hidden="true"
            className="card-dot size-1.5 rounded-full"
            style={{ background: t.dot }}
          />
          {tipoLabel(lang, p.tipo)}
        </span>
        <span className="truncate text-xs text-muted">{p.place}</span>
      </div>
      <h3 className="mt-1 font-display text-[21px] leading-[1.15] font-bold tracking-[-0.02em]">
        <Link
          href={href(`/proyecto/${p.slug}`)}
          className="text-ink no-underline hover:underline"
        >
          {p.name}
        </Link>
      </h3>
      <p className="m-0 flex-1 text-[15px] leading-[1.65] text-muted">
        {p.description}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.25 py-1 text-xs font-semibold text-body">
          <span
            className="size-1.75 rounded-full"
            style={{ background: ESTADOS[p.status] }}
          />
          {p.reviewed_on
            ? `${estadoLabel(lang, p.status)} · ${tr.common.reviewed} ${shortMonthL(lang, p.reviewed_on)}`
            : estadoLabel(lang, p.status)}
        </span>
        {p.repo_url && (
          <a
            href={p.repo_url}
            className="inline-flex items-center gap-1.25 rounded-full bg-soft px-2.25 py-1 text-xs font-semibold text-ink no-underline"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
            </svg>
            {tr.common.openSource}
          </a>
        )}
        {p.open_data && (
          <span className="inline-flex items-center gap-1.25 rounded-full bg-soft px-2.25 py-1 text-xs font-semibold text-ink">
            {DB_ICON}
            {tr.common.openData}
          </span>
        )}
      </div>
      {p.help_wanted.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2.5 text-[13px] text-ink">
          <b className="font-semibold">{tr.common.helpWanted}</b>{" "}
          {p.help_wanted.map((h) => helpLabel(lang, h)).join(", ")}
        </div>
      )}
      <div className="mt-1 flex min-h-6 items-center justify-between gap-2.5 border-t border-line-soft pt-3">
        <span className="min-w-0 text-[13px] text-muted">
          {temaLabel(lang, p.tema)}
          {p.maker && (
            <>
              {" · "}
              {onPickMaker ? (
                <button
                  type="button"
                  onClick={onPickMaker}
                  title={tr.explorer.seeMakerProjects}
                  className="cursor-pointer border-0 bg-transparent p-0 text-left text-[13px] text-ink underline underline-offset-2"
                >
                  {p.maker}
                </button>
              ) : (
                p.maker
              )}
            </>
          )}
        </span>
        <span className="inline-flex flex-none items-center gap-3">
          <button
            type="button"
            onClick={onLike}
            aria-pressed={liked}
            aria-label={tr.common.likeLabel}
            className={`pop inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold ${
              liked
                ? "border-[1.5px] border-accent bg-accent-soft text-accent"
                : "border-[1.5px] border-line bg-surface text-ink"
            }`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill={liked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 11v9H4v-9h3zm0 0 4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7" />
            </svg>
            <span className="pop-num">{likes}</span>
          </button>
          {p.url && (
            <a
              href={p.url}
              className="arrow-link inline-flex items-center gap-1 text-[13px] font-semibold whitespace-nowrap no-underline"
            >
              {tr.common.visit}
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M9 7h8v8" />
              </svg>
            </a>
          )}
        </span>
      </div>
    </article>
  );
}
