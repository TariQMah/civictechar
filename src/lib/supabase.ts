import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Sin variables de Supabase el sitio corre en modo demo, con los datos del prototipo. */
export const DEMO = !url || !anonKey;

/** Cliente sin sesión: lecturas públicas y RPC anónimas. Se puede usar dentro de `use cache`. */
export function publicClient() {
  if (DEMO) throw new Error("Supabase no está configurado");
  return createClient(url!, anonKey!, { auth: { persistSession: false } });
}

/** Cliente con la sesión del usuario (cookies). Solo para el panel. */
export async function sessionClient() {
  if (DEMO) throw new Error("Supabase no está configurado");
  const store = await cookies();
  return createServerClient(url!, anonKey!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Llamado desde un Server Component: el proxy se encarga de refrescar la sesión.
        }
      },
    },
  });
}

/** Cliente con la service role: solo para el cron de links. Nunca en el navegador. */
export function serviceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (DEMO || !key) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url!, key, { auth: { persistSession: false } });
}
