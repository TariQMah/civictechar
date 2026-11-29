import Link from "next/link";
import { LogoMark, Wordmark } from "./brand";

type Active = "explorar" | "problemas" | "sumar" | null;

export function SiteHeader({ active = null }: { active?: Active }) {
  const nav = (href: string, label: string, key: Active) => (
    <Link
      href={href}
      aria-current={active === key ? "page" : undefined}
      className={`no-underline ${active === key ? "font-semibold text-ink" : "text-muted"}`}
    >
      {label}
    </Link>
  );
  return (
    <header className="border-b border-line-soft">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-8 px-8 py-[22px]">
        <Link
          href="/"
          className="mr-auto flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.03em] no-underline"
        >
          <LogoMark />
          <Wordmark />
        </Link>
        <nav
          aria-label="Principal"
          className="flex flex-wrap gap-6 text-[15px]"
        >
          {nav("/#mapa", "Explorar", "explorar")}
          {nav("/problemas", "Problemas sin resolver", "problemas")}
          {nav("/#api", "API", null)}
        </nav>
        {active !== "sumar" && (
          <Link
            href="/sumar"
            className="rounded-full bg-ink px-[18px] py-3 text-[15px] font-semibold text-white no-underline hover:text-white"
          >
            Sumá un proyecto
          </Link>
        )}
      </div>
    </header>
  );
}
