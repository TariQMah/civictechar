// npm run db:migrate            → aplica las migraciones que falten
// npm run db:migrate -- --seed  → además carga los datos iniciales si la base está vacía
import { readdirSync, readFileSync } from "node:fs";
import postgres from "postgres";
import { databaseUrl } from "./env.mjs";

const sql = postgres(databaseUrl(), { onnotice: () => {}, max: 1 });

try {
  await sql`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set(
    (await sql`select name from schema_migrations`).map((r) => r.name),
  );
  const files = readdirSync("db/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const f of files) {
    if (done.has(f)) continue;
    await sql.begin(async (tx) => {
      await tx.unsafe(readFileSync(`db/migrations/${f}`, "utf8"));
      await tx`insert into schema_migrations (name) values (${f})`;
    });
    console.log(`✓ ${f}`);
  }
  if (files.every((f) => done.has(f))) console.log("La base ya está al día.");

  if (process.argv.includes("--seed")) {
    const [{ n }] = await sql`select count(*)::int as n from provinces`;
    if (n > 0) console.log("Ya hay datos: no cargo el seed de nuevo.");
    else {
      await sql.begin((tx) => tx.unsafe(readFileSync("db/seed.sql", "utf8")));
      const [{ p }] = await sql`select count(*)::int as p from projects`;
      console.log(`✓ seed: ${p} proyectos`);
    }
  }
} catch (e) {
  console.error("✗", e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
