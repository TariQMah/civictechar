import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SumarForm } from "@/components/sumar-form";
import { getProvinces } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Sumá un proyecto",
  description:
    "¿Hiciste algo para tu ciudad? Sumalo al mapa de la tecnología cívica argentina.",
  path: "/sumar",
});

export default async function Page() {
  const provinces = await getProvinces();
  return (
    <div className="min-h-screen bg-white text-ink">
      <SiteHeader active="sumar" />
      <SumarForm provinces={provinces} />
      <SiteFooter />
    </div>
  );
}
