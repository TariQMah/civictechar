import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Ícono para la pantalla de inicio del celular. iOS redondea las esquinas solo: el fondo va de borde a borde. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: "#111827",
      }}
    >
      <svg width="132" height="132" viewBox="4 4 22 22">
        <path
          d="M11 10l-5 5 5 5M19 10l5 5-5 5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="15" cy="15" r="2.8" fill="#1d4ed8" />
      </svg>
    </div>,
    size,
  );
}
