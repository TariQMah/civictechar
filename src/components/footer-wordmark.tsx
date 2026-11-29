"use client";

import { useEffect, useRef, useState } from "react";

const WORD = "civictech";

/**
 * La palabra gigante del footer. Cuando llega a la pantalla, las letras suben una por una
 * y al final el punto azul late una vez. Sin JS o con "reducir movimiento" se ve quieta.
 */
export function FooterWordmark() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [phase, setPhase] = useState<"idle" | "pre" | "in">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // ya se ve: no la escondemos
    setPhase("pre");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setPhase("in");
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <p
      ref={ref}
      aria-hidden="true"
      className={`footer-word mt-14 mb-12 font-display text-[clamp(56px,11.5vw,164px)] leading-[0.9] font-bold tracking-[-0.06em] whitespace-nowrap text-ink ${phase === "idle" ? "" : `footer-${phase}`}`}
    >
      {[...WORD, "•", "a", "r"].map((ch, i) =>
        ch === "•" ? (
          <span
            key={i}
            className="footer-dot mx-[0.04em] inline-block size-[0.16em] rounded-full bg-dot align-middle"
            style={{ "--i": i } as React.CSSProperties}
          />
        ) : (
          <span
            key={i}
            className="footer-char inline-block"
            style={{ "--i": i } as React.CSSProperties}
          >
            {ch}
          </span>
        ),
      )}
    </p>
  );
}
