# civictech.ar

El mapa de la tecnología cívica argentina. Next.js 16 (App Router, Cache Components) + Supabase + Tailwind 4.

## Arrancar

```bash
npm install
cp .env.example .env.local   # dejalo vacío para modo demo
npm run dev
```

Sin las variables de Supabase el sitio corre en **modo demo**: muestra los 76 proyectos del prototipo y los formularios responden bien, pero no guardan nada. El panel `/admin` también abre sin login, con envíos de ejemplo.

## Conectar Supabase

1. Creá un proyecto en Supabase.
2. En el SQL Editor corré `supabase/migrations/20261128000000_init.sql` y después `supabase/seed.sql`. Con la CLI: `supabase db push` y `supabase db seed`.
3. Copiá la URL y la anon key a `.env.local`.
4. En **Authentication → URL Configuration** agregá `http://localhost:3000/auth/callback` y la URL de producción.
5. Creá tu usuario en **Authentication → Users** y hacete admin:
   ```sql
   insert into public.admins (user_id, name)
   select id, 'Ariel' from auth.users where email = 'tu@mail.com';
   ```
6. Entrá a `/admin/login` y pedí el link.

Más detalle del esquema en `supabase/README.md`.

## Páginas

| Ruta | Qué es |
|---|---|
| `/` | Home: proyecto del mes, newsletter, mapa 3D con filtros, API |
| `/provincia/[id]` | La home con la provincia elegida, con título y descripción propios para Google |
| `/sumar` | Formulario para sumar un proyecto (queda pendiente de moderación) |
| `/problemas` | Problemas sin resolver: votar, "Yo lo encaro", contar uno nuevo |
| `/legales` | Privacidad, cookies y términos |
| `/admin` | Panel de moderación (login por link mágico, solo admins) |
| `/api/proyectos` | API pública en JSON (`/api/proyectos.json` también anda). Filtro: `?provincia=santa-fe` |
| `/api/cron/check-links` | Robot semanal que revisa los links (Vercel Cron, ver `vercel.json`) |

## Cómo está armado

- `src/lib/data.ts`: lecturas con `"use cache"` y tags (`projects`, `problems`). El panel invalida con `updateTag` al publicar, así que lo nuevo aparece al toque.
- `src/app/actions.ts`: server actions públicas. Llaman a las funciones de Supabase que validan los datos y dejan todo como pendiente.
- `src/app/admin/`: panel de moderación y sus acciones. Los permisos los controla la base con RLS, no solo el front.
- `src/proxy.ts`: refresca la sesión y protege `/admin` (en Next 16 `middleware` se llama `proxy`).
- `src/lib/consent.ts` y `src/components/cookie-consent.tsx`: aviso de cookies. Google Analytics recién se carga cuando la persona acepta. Si después lo desactiva, borra las cookies `_ga`.
- Las fuentes (Inter y Space Grotesk) están alojadas en el sitio, así no hay pedidos a Google Fonts.
- Votos y "Me sirvió" usan un id anónimo guardado en `localStorage` (`ct_votos`).

## Antes de publicar

- [ ] Completar los datos marcados en amarillo en `/legales` y hacerlo revisar por un abogado.
- [ ] Registrar la base de datos ante la AAIP.
- [ ] Configurar Turnstile (anti-spam) y los mails de aviso al publicar o rechazar. Hoy el panel ofrece un `mailto:` ya redactado.
- [ ] Completar los 9 proyectos nacionales que vienen sin descripción (ArgentiNat, eBird, etc.).
- [ ] Revisar los proyectos "Sin revisar".
