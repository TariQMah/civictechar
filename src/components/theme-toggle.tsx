"use client";

const KEY = "ct_theme";

/**
 * Botón de tema del header: pasa de claro a oscuro y al revés.
 * Si lo elegido coincide con el sistema, borramos la preferencia y el sitio vuelve a seguir al sistema.
 * El ícono (luna o sol) lo decide el CSS, así no hay salto al cargar.
 */
export function ThemeToggle({ label }: { label: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const sysDark = matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark =
      root.classList.contains("dark") ||
      (!root.classList.contains("light") && sysDark);
    const next = isDark ? "light" : "dark";
    root.classList.remove("dark", "light");
    try {
      if ((next === "dark") === sysDark) {
        localStorage.removeItem(KEY);
      } else {
        root.classList.add(next);
        localStorage.setItem(KEY, next);
      }
    } catch {
      root.classList.add(next);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-9 cursor-pointer place-items-center rounded-full border border-line bg-transparent text-muted hover:text-ink"
    >
      <svg
        className="theme-moon"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
      <svg
        className="theme-sun"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
