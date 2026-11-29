"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LANG, type Lang, getDict, lp } from "@/lib/i18n";

const LangContext = createContext<Lang>(DEFAULT_LANG);

/** Lo pone el layout de [lang]: los componentes del cliente leen el idioma con useI18n(). */
export function I18nProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useI18n() {
  const lang = useContext(LangContext);
  return { lang, t: getDict(lang), href: (path: string) => lp(lang, path) };
}
