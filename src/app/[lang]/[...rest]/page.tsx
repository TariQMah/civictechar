import { notFound } from "next/navigation";

/** Cualquier ruta que no existe cae acá y muestra el 404 del sitio (app/[lang]/not-found.tsx) en su idioma. */
export default function CatchAll() {
  notFound();
}
