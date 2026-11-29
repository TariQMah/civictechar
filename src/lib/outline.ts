/**
 * Encuadra el contorno de una provincia en su propia caja, para dibujarlo suelto
 * (hero, desafío de provincias). `px` es el grosor del trazo en pantalla para un dibujo de `size` px.
 */
export function fitOutline(d: string, size: number, px: number) {
  const pts = [...d.matchAll(/([\d.]+),([\d.]+)/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  const pad = Math.max(w, h) * 0.06;
  const viewBox = [x0 - pad, y0 - pad, w + 2 * pad, h + 2 * pad]
    .map((n) => n.toFixed(1))
    .join(" ");
  return { viewBox, stroke: (Math.max(w, h) * 1.12 * px) / size };
}
