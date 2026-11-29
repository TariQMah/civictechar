export function LogoMark({
  size = 30,
  inverted = false,
}: {
  size?: number;
  inverted?: boolean;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <rect
        width="30"
        height="30"
        rx="9"
        fill={inverted ? "#ffffff" : "#111827"}
      />
      <path
        d="M9 21c2-6 4-10 6-12 2 2 4 6 6 12"
        fill="none"
        stroke={inverted ? "#111827" : "#ffffff"}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="9" r="2.6" fill="#1d4ed8" />
    </svg>
  );
}

/** "civictech•ar" con el punto del color de acento. */
export function Wordmark({ dot = 6 }: { dot?: number }) {
  return (
    <span>
      civictech
      <span
        className="mx-px inline-block rounded-full bg-accent align-middle"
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
