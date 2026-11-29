import { ImageResponse } from "next/og";
import { PROVINCE_SHAPES } from "./geo";

export const OG_SIZE = { width: 1200, height: 630 };

const RAMP = (c: number) =>
  c === 0 ? "#e4e7ec" : c <= 2 ? "#bcd0fb" : c <= 5 ? "#7ea2f5" : "#3e6ee8";
const ACCENT = "#1d4ed8";

/**
 * Imagen para compartir (1200×630): texto a la izquierda y el mapa a la derecha.
 * Sin `highlight`, el mapa se pinta por cantidad de proyectos, como en la home.
 * `highlight: "all"` pinta todo el país (proyectos de alcance nacional).
 * `kicker` es una línea chica arriba del título (por ejemplo, tipo y lugar de un proyecto).
 * Usa la tipografía por defecto de next/og: las fuentes del sitio son woff2 y ImageResponse no las lee.
 */
export function ogImage({
  title,
  subtitle,
  counts,
  highlight,
  kicker,
}: {
  title: string;
  subtitle: string;
  counts: Record<string, number>;
  highlight?: string;
  kicker?: string;
}) {
  const fill = (id: string) =>
    highlight === "all"
      ? "#7ea2f5"
      : highlight
        ? id === highlight
          ? ACCENT
          : "#e4e7ec"
        : RAMP(counts[id] || 0);
  // Los nombres largos pasan a dos líneas más chicas en vez de tres que empujan el subtítulo afuera.
  const titleSize = title.length > 40 ? 56 : title.length > 24 ? 64 : 76;
  const shapes = PROVINCE_SHAPES.filter((p) => p.id !== "caba");
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#ffffff",
        color: "#111827",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "64px 0 64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: "-0.03em",
          }}
        >
          <svg
            width="52"
            height="52"
            viewBox="0 0 30 30"
            style={{ marginRight: 16 }}
          >
            <rect width="30" height="30" rx="9" fill="#111827" />
            <path
              d="M9 21c2-6 4-10 6-12 2 2 4 6 6 12"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="9" r="2.6" fill={ACCENT} />
          </svg>
          civictech
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: 9,
              background: ACCENT,
              margin: "6px 2px 0",
            }}
          />
          ar
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: "auto",
          }}
        >
          {kicker && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontSize: 26,
                color: "#4b5563",
                marginBottom: 22,
              }}
            >
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 12,
                  background: ACCENT,
                  marginRight: 14,
                }}
              />
              {kicker}
            </div>
          )}
          <div
            style={{
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
              maxWidth: 700,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 30,
              lineHeight: 1.4,
              color: "#4b5563",
              marginTop: 28,
              maxWidth: 720,
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 360,
          background: "#f5f6f8",
        }}
      >
        <svg width="250" height="574" viewBox="0 -10 440 1010">
          {shapes.map((p) => (
            <path
              key={p.id}
              d={p.d}
              fill={fill(p.id)}
              stroke="#ffffff"
              strokeWidth={1.4}
              strokeLinejoin="round"
            />
          ))}
          {/* CABA es un punto: cuando es la resaltada lo agrandamos para que se vea. */}
          <circle
            cx={330}
            cy={334}
            r={highlight === "caba" ? 18 : 8}
            fill={fill("caba")}
            stroke="#ffffff"
            strokeWidth={highlight === "caba" ? 4 : 2}
          />
        </svg>
      </div>
    </div>,
    OG_SIZE,
  );
}

export function countByProvince(projects: { province_id: string | null }[]) {
  const m: Record<string, number> = {};
  for (const p of projects)
    if (p.province_id) m[p.province_id] = (m[p.province_id] || 0) + 1;
  return m;
}
