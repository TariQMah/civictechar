"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Número que sube desde 0 cuando entra en pantalla.
 * El HTML del servidor ya trae el valor final (Google y sin JS lo ven bien);
 * respeta "reducir movimiento".
 */
export function CountUp({
  to,
  duration = 1100,
}: {
  to: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      to <= 0 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let raf = 0;
    const run = () => {
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / duration);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setN(0);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">{to}</span>
      <span aria-hidden="true">{n}</span>
    </span>
  );
}
