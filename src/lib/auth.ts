import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { DEMO, db } from "./db";
import { mails, sendEmail } from "./email";

/**
 * Login del panel con link mágico:
 *  1. Pedís el link con tu email. Si estás en `admins`, se guarda el hash de un token que vale 15 minutos.
 *  2. El link (/auth/verify?token=…) se usa una sola vez y crea una sesión de 30 días en una cookie httpOnly.
 * En la base solo se guardan hashes: si alguien lee la base no puede entrar.
 */

export const SESSION_COOKIE = "ct_session";
const SESSION_DAYS = 30;
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const hash = (v: string) => createHash("sha256").update(v).digest("hex");
const token = () => randomBytes(32).toString("base64url");

export type Admin = { email: string; name: string };

export async function requestLogin(email: string) {
  const [admin] =
    await db()`select email from admins where email = ${email.trim().toLowerCase()}`;
  if (!admin) return; // no decimos si existe o no
  const t = token();
  await db()`delete from login_tokens where expires_at < now() or used_at is not null`;
  await db()`insert into login_tokens (token_hash, email, expires_at)
             values (${hash(t)}, ${admin.email}, now() + interval '15 minutes')`;
  const m = mails.login(`${SITE}/auth/verify?token=${t}`);
  await sendEmail(admin.email, m.subject, m.text);
}

/** Canjea el token del mail por una sesión. Devuelve false si venció o ya se usó. */
export async function verifyLogin(t: string): Promise<boolean> {
  const [row] = await db()`
    update login_tokens set used_at = now()
    where token_hash = ${hash(t)} and used_at is null and expires_at > now()
    returning email`;
  if (!row) return false;
  const sid = token();
  await db()`insert into sessions (id_hash, email, expires_at)
             values (${hash(sid)}, ${row.email}, now() + make_interval(days => ${SESSION_DAYS}))`;
  (await cookies()).set(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return true;
}

/** El admin logueado, o null. En modo demo no hay login. */
export async function currentAdmin(): Promise<Admin | null> {
  if (DEMO) return { email: "demo@civictech.ar", name: "Modo demo" };
  const sid = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!sid) return null;
  const [row] = await db()<Admin[]>`
    select a.email::text as email, a.name
    from sessions s join admins a on a.email = s.email
    where s.id_hash = ${hash(sid)} and s.expires_at > now()`;
  return row ? { email: row.email, name: row.name } : null;
}

export async function logout() {
  const store = await cookies();
  const sid = store.get(SESSION_COOKIE)?.value;
  if (sid && !DEMO)
    await db()`delete from sessions where id_hash = ${hash(sid)}`;
  store.delete(SESSION_COOKIE);
}
