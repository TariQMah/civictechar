import "server-only";
import postgres from "postgres";

/** Sin DATABASE_URL el sitio corre en modo demo, con los datos del prototipo. */
export const DEMO = !process.env.DATABASE_URL;

const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

/**
 * Conexión a Postgres (Neon en producción, Docker o Neon en local).
 * En Neon usá la connection string "pooled" (la que tiene -pooler en el host).
 */
export function db() {
  if (DEMO) throw new Error("DATABASE_URL no está configurada");
  if (!globalForDb.sql) {
    globalForDb.sql = postgres(process.env.DATABASE_URL!, {
      max: 5,
      idle_timeout: 20,
      prepare: false, // necesario con el pooler de Neon (PgBouncer en modo transacción)
      onnotice: () => {},
      // Fechas como texto ISO: se serializan sin vueltas hacia el cliente y la caché.
      types: {
        date: {
          to: 1082,
          from: [1082],
          serialize: (x: string) => x,
          parse: (x: string) => x,
        },
        timestamptz: {
          to: 1184,
          from: [1184, 1114],
          serialize: (x: string) => x,
          parse: (x: string) => new Date(x).toISOString(),
        },
      },
    });
  }
  return globalForDb.sql;
}
