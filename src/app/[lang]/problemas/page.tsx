import type { Metadata } from "next";
import { Kicker } from "@/components/brand";
import { Problemas } from "@/components/problemas";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProblems, getProvinces } from "@/lib/data";
import { DEMO } from "@/lib/db";
import { getDict, i18n, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/problemas">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.problemasTitle,
    description: t.meta.problemasDescription,
    path: "/problemas",
  });
}

export default async function Page({ params }: PageProps<"/[lang]/problemas">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const { t } = i18n(lang);
  const [problems, provinces] = await Promise.all([
    getProblems(),
    getProvinces(),
  ]);
  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteHeader lang={lang} active="problemas" />
      <main className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{t.problemas.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {t.problemas.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {t.problemas.intro}
        </p>
        {DEMO && (
          <p className="mt-4 text-[13px] text-muted">{t.problemas.demo}</p>
        )}
        <Problemas problems={problems} provinces={provinces} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
