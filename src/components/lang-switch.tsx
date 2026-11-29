"use client";

import { usePathname } from "next/navigation";
import { lp, otherLang } from "@/lib/i18n";
import { useI18n } from "./i18n-provider";

/** Link a la misma página en el otro idioma. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();
  const other = otherLang(lang);
  // La ruta puede llegar con o sin prefijo (el proxy reescribe /x a /es/x): la normalizamos.
  const path = (usePathname() || "/").replace(/^\/(es|en)(?=\/|$)/, "") || "/";
  const label = other === "en" ? "English" : "Español";
  return (
    <a
      href={lp(other, path)}
      hrefLang={other === "en" ? "en" : "es-AR"}
      lang={other === "en" ? "en" : "es"}
      aria-label={label}
      title={label}
      className={`no-underline ${className}`}
    >
      {other === "en" ? "EN" : "ES"}
      <span className="sr-only"> · {t.footer.language}</span>
    </a>
  );
}
