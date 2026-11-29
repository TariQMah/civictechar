/**
 * Ícono del arco. Los colores salen de variables CSS para que se adapte al modo oscuro.
 * `live`: el punto azul late cada tanto, como un indicador "en vivo" (se apaga con "reducir movimiento").
 */
export function LogoMark({
  size = 30,
  inverted = false,
  live = false,
}: {
  size?: number;
  inverted?: boolean;
  live?: boolean;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <rect
        width="30"
        height="30"
        rx="9"
        fill={inverted ? "var(--color-surface)" : "var(--color-ink)"}
      />
      <path
        d="M9 21c2-6 4-10 6-12 2 2 4 6 6 12"
        fill="none"
        stroke={inverted ? "var(--color-ink)" : "var(--color-surface)"}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {live && (
        <circle
          className="logo-ping"
          cx="15"
          cy="9"
          r="2.6"
          fill="var(--color-dot)"
        />
      )}
      <circle cx="15" cy="9" r="2.6" fill="var(--color-dot)" />
    </svg>
  );
}

/** "civictech•ar" con el punto del color de acento. */
export function Wordmark({ dot = 6 }: { dot?: number }) {
  return (
    <span>
      civictech
      <span
        className="mx-px inline-block rounded-full bg-dot align-middle"
        style={{ width: dot, height: dot }}
      />
      ar
    </span>
  );
}

export function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted">
      <span className="size-2 rounded-full bg-accent" />
      {children}
    </p>
  );
}
