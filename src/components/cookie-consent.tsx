"use client";

import Link from "next/link";
import Script from "next/script";
import { useState } from "react";
import { reopenConsent, saveChoice, useConsent } from "@/lib/consent";

// Contenedor de Google Tag Manager (es público). GA4 se configura adentro del contenedor.
const GTM_ID = "GTM-MRW9PFPP";

export function Switch({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`flex h-[30px] w-[52px] flex-none cursor-pointer items-center rounded-full border-0 p-[3px] ${
        on ? "justify-end bg-accent" : "justify-start bg-[#c7cbd3]"
      }`}
    >
      <span className="size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(17,24,39,.3)]" />
    </button>
  );
}

/** Aviso de cookies + Google Tag Manager (con GA4), que solo se carga si la persona acepta. */
export function CookieConsent() {
  const { choice, open, ready } = useConsent();
  const [config, setConfig] = useState(false);
  const [an, setAn] = useState(false);
  const show = ready && (choice === null || open);

  return (
    <>
      {choice === "todas" && (
        <>
          <Script id="gtm" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
            strategy="afterInteractive"
          />
        </>
      )}
      {show && (
        <div
          role="region"
          aria-label="Aviso de cookies"
          className="fixed bottom-6 left-6 z-50 box-border w-[min(440px,calc(100vw-48px))] rounded-[22px] border border-line bg-white p-6 shadow-[0_24px_48px_-20px_rgba(17,24,39,.35)]"
        >
          <p className="m-0 font-display text-[19px] font-bold tracking-[-0.02em]">
            ¿Nos dejás medir?
          </p>
          <p className="mt-2 text-[15px] leading-[1.55] text-muted">
            Usamos cookies de analítica para saber qué partes del mapa sirven.
            Solo se activan si aceptás.{" "}
            <Link href="/legales#cookies" className="text-ink">
              Ver cookies
            </Link>
          </p>
          {config && (
            <div className="mt-4 border-t border-line-soft">
              <div className="flex items-center justify-between gap-4 border-b border-line-soft py-3.5">
                <div>
                  <p className="m-0 text-[15px] font-semibold">Necesarias</p>
                  <p className="mt-0.5 text-sm text-muted">
                    Hacen funcionar el sitio.
                  </p>
                </div>
                <span className="flex-none text-[13px] font-semibold text-muted">
                  Siempre activas
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="m-0 text-[15px] font-semibold">Analítica</p>
                  <p className="mt-0.5 text-sm text-muted">
                    Google Analytics, sin tu IP.
                  </p>
                </div>
                <Switch
                  on={an}
                  onToggle={() => setAn(!an)}
                  label="Cookies de analítica"
                />
              </div>
            </div>
          )}
          <div className="mt-[18px] grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => saveChoice("necesarias")}
              className="min-h-[46px] cursor-pointer rounded-full border-[1.5px] border-ink bg-white text-[15px] font-semibold text-ink"
            >
              Solo necesarias
            </button>
            <button
              type="button"
              onClick={() => saveChoice("todas")}
              className="min-h-[46px] cursor-pointer rounded-full border-[1.5px] border-ink bg-ink text-[15px] font-semibold text-white"
            >
              Aceptar todas
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              config ? saveChoice(an ? "todas" : "necesarias") : setConfig(true)
            }
            className="mt-3 cursor-pointer border-0 bg-transparent px-0 py-1.5 text-sm font-medium text-muted underline"
          >
            {config ? "Guardar mi elección" : "Elegir qué aceptar"}
          </button>
        </div>
      )}
    </>
  );
}

export function ReopenConsentButton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={reopenConsent}
      className={`cursor-pointer border-0 bg-transparent p-0 text-sm text-muted ${className}`}
    >
      Configurar cookies
    </button>
  );
}
