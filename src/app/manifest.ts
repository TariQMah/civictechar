import type { MetadataRoute } from "next";
import { HOME_DESCRIPTION } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "civictech.ar — Tecnología cívica, provincia por provincia",
    short_name: "civictech.ar",
    description: HOME_DESCRIPTION,
    lang: "es-AR",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#111827",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
