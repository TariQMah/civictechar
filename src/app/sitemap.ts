import type { MetadataRoute } from "next";
import { getProvinces } from "@/lib/data";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://civictech.ar";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const provinces = await getProvinces();
  return [
    { url: SITE, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/problemas`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE}/sumar`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/legales`, changeFrequency: "yearly", priority: 0.2 },
    ...provinces.map((p) => ({ url: `${SITE}/provincia/${p.id}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
