import type { Metadata } from "next";
import { Kicker } from "@/components/brand";
import { Problemas } from "@/components/problemas";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProblems, getProvinces } from "@/lib/data";
import { DEMO } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Problemas sin resolver",
  description:
    "Lo que tu ciudad necesita y nadie construyó todavía. Votá, proponé y encará un problema.",
  path: "/problemas",
});

export default async function Page() {
  const [problems, provinces] = await Promise.all([
    getProblems(),
    getProvinces(),
  ]);
  return (
    <div className="min-h-screen bg-white text-ink">
      <SiteHeader active="problemas" />
      <main className="mx-auto max-w-[1240px] px-8 pt-[104px] pb-32">
        <Kicker>Problemas sin resolver</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
          Lo que tu ciudad necesita y nadie construyó
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          Los vecinos cuentan un problema de su ciudad que todavía no tiene
          herramienta. Quien sabe construir elige uno y avisa que lo encara.
          Cuando hay algo andando, pasa al mapa.
        </p>
        {DEMO && (
          <p className="mt-4 text-[13px] text-muted">
            Modo demo: los problemas y votos son ejemplos.
          </p>
        )}
        <Problemas problems={problems} provinces={provinces} />
      </main>
      <SiteFooter />
    </div>
  );
}
