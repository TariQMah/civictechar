# civictech.ar

El mapa de la tecnología cívica argentina. Next.js 16 (App Router, Cache Components) + Postgres (Neon) + Tailwind 4.

## Arrancar en local

```bash
npm install
cp .env.example .env.local
```

**Opción A: sin base (modo demo).** Dejá `DATABASE_URL` vacío y corré `npm run dev`. Se ven los 76 proyectos del prototipo y el panel abre sin login, pero no se guarda nada.

**Opción B: con base.**

1. Levantá Postgres. Elegí una de dos:
   - Docker: `npm run db:up` y poné `DATABASE_URL=postgres://civictech:civictech@localhost:5432/civictech`.
   - Neon: creá un proyecto (o una rama `dev`) y pegá la connection string _pooled_.
2. Creá las tablas y cargá los proyectos: `npm run db:setup`.
3. Hacete admin: `npm run admin:add -- tu@mail.com "Ariel"`.
4. Corré `npm run dev` y entrá a http://localhost:3000/admin. Pedí el link: sin `BREVO_API_KEY`, el mail con el link aparece en la terminal.

| Script                                | Qué hace                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------- |
| `npm run db:up`                       | Postgres 17 en Docker (`docker-compose.yml`)                              |
| `npm run db:migrate`                  | Aplica las migraciones de `db/migrations` que falten                      |
| `npm run db:setup`                    | Migraciones + datos iniciales (`db/seed.sql`), solo si la base está vacía |
| `npm run admin:add -- email "Nombre"` | Agrega o actualiza un admin                                               |

## Producción (Vercel + Neon)

1. Creá la base en Neon y corré `DATABASE_URL=… npm run db:setup` y `npm run admin:add` apuntando a ella.
2. En Vercel cargá `DATABASE_URL` (la pooled), `NEXT_PUBLIC_SITE_URL`, `BREVO_API_KEY`, `EMAIL_FROM` y `CRON_SECRET`.
3. En Brevo verificá el dominio `civictech.ar` (Senders, Domains & Dedicated IPs → Domains) para poder mandar desde `hola@civictech.ar`.
4. El cron de `vercel.json` corre el robot de links los lunes a la mañana.

## Páginas

| Ruta                    | Qué es                                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------- |
| `/`                     | Home: proyecto del mes, newsletter, mapa 3D con filtros, API                            |
| `/provincia/[id]`       | La home con la provincia elegida, con título y descripción propios para Google          |
| `/sumar`                | Formulario para sumar un proyecto (queda pendiente de moderación)                       |
| `/problemas`            | Problemas sin resolver: votar, "Yo lo encaro", contar uno nuevo                         |
| `/legales`              | Privacidad, cookies y términos                                                          |
| `/admin`                | Panel de moderación (login por link mágico, solo admins)                                |
| `/newsletter/baja`      | Baja del newsletter (link que va en cada mail)                                          |
| `/api/proyectos`        | API pública en JSON (`/api/proyectos.json` también anda). Filtro: `?provincia=santa-fe` |
| `/api/cron/check-links` | Robot semanal que revisa los links (Vercel Cron, ver `vercel.json`)                     |

## Cómo está armado

- `db/migrations/0001_init.sql`: tablas, vistas públicas (`public_projects`, `public_problems`) y funciones que validan lo que manda la gente y lo dejan como pendiente.
- `src/lib/db.ts`: conexión con `postgres` (postgres.js). `prepare: false` para que funcione con el pooler de Neon.
- `src/lib/data.ts`: lecturas con `"use cache"` y tags (`projects`, `problems`). El panel invalida con `updateTag` al publicar.
- `src/app/actions.ts`: server actions públicas (sumar, votar, newsletter).
- `src/lib/auth.ts`: login del panel. Tokens de un solo uso que vencen a los 15 minutos, sesiones de 30 días en cookie `httpOnly`. En la base solo se guardan hashes.
- `src/lib/email.ts`: mails con Brevo (por HTTP, sin dependencias). Sin clave, los muestra en la terminal.
- `src/app/admin/`: panel de moderación. Al publicar o rechazar un proyecto le avisa por mail a quien lo mandó.
- `src/proxy.ts`: si no hay cookie de sesión, `/admin` manda al login (en Next 16 `middleware` se llama `proxy`).
- `src/lib/consent.ts` y `src/components/cookie-consent.tsx`: aviso de cookies. Google Analytics solo se carga cuando la persona acepta, y si después lo desactiva se borran las cookies `_ga`.
- Las fuentes (Inter y Space Grotesk) están alojadas en el sitio, así no hay pedidos a Google Fonts.
- Votos y "Me sirvió" usan un id anónimo guardado en `localStorage` (`ct_votos`).

## Antes de publicar

- [ ] Completar los datos marcados en amarillo en `/legales` y hacerlo revisar por un abogado.
- [ ] Registrar la base de datos ante la AAIP.
- [ ] Configurar Brevo (dominio verificado) y Turnstile (anti-spam).
- [ ] Completar los 9 proyectos nacionales que vienen sin descripción (ArgentiNat, eBird, etc.).
- [ ] Revisar los proyectos "Sin revisar".
