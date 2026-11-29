"use client";

import { useState } from "react";
import { saveChoice, useConsent } from "@/lib/consent";
import { Switch } from "./cookie-consent";

/** Panel de la página de cookies para cambiar la elección. */
export function CookiePrefs() {
  const { choice, ready } = useConsent();
  const [draft, setDraft] = useState<boolean | null>(null);
  const [saved, setSaved] = useState(false);
  const an = draft ?? choice === "todas";

  return (
    <div>
      <div className="max-w-[640px] rounded-[20px] border-[1.5px] border-line px-6 py-2">
        <div className="flex items-center justify-between gap-5 border-b border-line-soft py-[18px]">
          <div>
            <p className="!m-0 font-semibold !text-ink">Necesarias</p>
            <p className="!mt-0.5 !mb-0 !text-[15px]">
              Hacen funcionar el sitio. No se pueden apagar.
            </p>
          </div>
          <span className="flex-none text-sm font-semibold text-muted">
            Siempre activas
          </span>
        </div>
        <div className="flex items-center justify-between gap-5 py-[18px]">
          <div>
            <p className="!m-0 font-semibold !text-ink">Analítica</p>
            <p className="!mt-0.5 !mb-0 !text-[15px]">
              Nos ayuda a saber qué partes del mapa sirven.
            </p>
          </div>
          <Switch
            on={ready && an}
            onToggle={() => {
              setDraft(!an);
              setSaved(false);
            }}
            label="Cookies de analítica"
          />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => {
            saveChoice(an ? "todas" : "necesarias");
            setSaved(true);
          }}
          className="min-h-12 cursor-pointer rounded-full border-0 bg-ink px-6 text-[15px] font-semibold text-white"
        >
          Guardar mi elección
        </button>
        {saved && (
          <span
            role="status"
            className="text-[15px] font-medium text-[#166534]"
          >
            ✓ Guardado: {an ? "necesarias y analítica." : "solo necesarias."}
          </span>
        )}
      </div>
    </div>
  );
}
