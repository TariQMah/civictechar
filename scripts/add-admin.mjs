// npm run admin:add -- tu@mail.com "Tu nombre"
import postgres from "postgres";
import { databaseUrl } from "./env.mjs";

const [email, ...rest] = process.argv.slice(2);
const name = rest.join(" ") || email?.split("@")[0];
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Uso: npm run admin:add -- tu@mail.com "Tu nombre"');
  process.exit(1);
}
const sql = postgres(databaseUrl(), { max: 1 });
await sql`insert into admins (email, name) values (${email.toLowerCase()}, ${name})
          on conflict (email) do update set name = excluded.name`;
console.log(`✓ ${email} es admin. Entrá a /admin/login.`);
await sql.end();
