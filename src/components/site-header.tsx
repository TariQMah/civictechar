import Link from "next/link";
import { type Lang, i18n } from "@/lib/i18n";
import { LogoMark, Wordmark } from "./brand";
import { LangSwitch } from "./lang-switch";
import { ThemeToggle } from "./theme-toggle";

type Active = "explorar" | "problemas" | "sumar" | null;

export function SiteHeader({
  lang,
  active = null,
}: {
  lang: Lang;
  active?: Active;
}) {
  const { t, href } = i18n(lang);
  const nav = (path: string, label: string, key: Active) => (
    <Link
      href={href(path)}
      aria-current={key && active === key ? "page" : undefined}
      className={`no-underline ${key && active === key ? "font-semibold text-ink" : "text-muted"}`}
    >
      {label}
    </Link>
  );
  return (
    <header className="border-b border-line-soft">
      <div className="mx-auto flex max-w-310 flex-wrap items-center gap-8 px-8 py-5.5">
        <Link
          href={href("/")}
          className="mr-auto flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.03em] no-underline"
        >
          <LogoMark live />
          <Wordmark />
        </Link>
        <nav
          aria-label={t.header.navLabel}
          className="flex flex-wrap items-center gap-6 text-[15px]"
        >
          {nav("/#mapa", t.header.explore, "explorar")}
          {nav("/problemas", t.header.problems, "problemas")}
          {nav("/#api", t.header.api, null)}
          <LangSwitch className="rounded-full border border-line px-2.5 py-1 text-[13px] font-semibold text-muted" />
          <ThemeToggle label={t.header.theme} />
        </nav>
        {active !== "sumar" && (
          <Link
            href={href("/sumar")}
            className="rounded-full bg-ink px-4.5 py-3 text-[15px] font-semibold text-on-ink no-underline hover:text-on-ink"
          >
            {t.common.sumarCta}
          </Link>
        )}
      </div>
    </header>
  );
}
