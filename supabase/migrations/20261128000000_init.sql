-- civictech.ar — esquema inicial para Supabase (Postgres 15+)
-- Correr en el SQL Editor o con `supabase db push`.
--
-- Idea general:
--   * Todo lo que manda la gente entra como 'pendiente' y solo se ve cuando un admin lo publica.
--   * El público (anon) no escribe tablas directo: usa funciones (RPC) que validan y fuerzan el estado.
--   * Los emails viven en tablas aparte que el público nunca puede leer.
--   * Votos y "Me sirvió" se cuentan por un voter_id anónimo (uuid guardado en el navegador, ct_votos).

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ───────────────────────── Tipos ─────────────────────────

create type public.project_type as enum
  ('Vecinos', 'Emprendimiento', 'ONG', 'Universidad', 'Ciencia ciudadana', 'Gobierno', 'Espacio político');

create type public.project_status as enum
  ('Activo', 'Prototipo', 'Pausado', 'Archivado', 'Sin revisar');

create type public.review_state as enum
  ('pendiente', 'publicado', 'rechazado');

create type public.submitter_role as enum
  ('autor', 'conocido');

-- ───────────────────────── Admins ─────────────────────────

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- ───────────────────────── Provincias ─────────────────────────

create table public.provinces (
  id   text primary key,              -- 'santa-fe', 'caba', …
  name text not null unique
);

create table public.open_data_portals (
  id          bigint generated always as identity primary key,
  province_id text not null references public.provinces (id),
  name        text not null,
  url         text
);

-- ───────────────────────── Proyectos ─────────────────────────

create table public.projects (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name          text not null check (char_length(name) between 2 and 80),
  province_id   text references public.provinces (id),   -- null = alcance nacional sin sede
  place         text,                                     -- ciudad, o 'Alcance nacional'
  is_national   boolean not null default false,
  tipo          public.project_type,
  tema          text,
  description   text check (char_length(description) <= 280),
  url           text,
  maker         text,                                     -- quién lo hace (texto público)
  logo_url      text,
  status        public.project_status not null default 'Sin revisar',
  reviewed_on   date,                                     -- cuándo se chequeó el estado a mano
  repo_url      text,
  open_data     boolean not null default false,
  help_wanted   text[] not null default '{}'
    check (help_wanted <@ array['Programación','Diseño','Datos','Difusión','Testeo','Financiamiento']),
  featured_month date,                                    -- "Proyecto del mes" (primer día del mes)
  link_checked_at timestamptz,                            -- último chequeo automático del link
  link_failures  int not null default 0,                  -- fallas seguidas; a las 3 pasa a 'Pausado'
  review        public.review_state not null default 'pendiente',
  reject_reason text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  published_at  timestamptz,
  check (province_id is not null or is_national)
);

create index projects_public_idx on public.projects (review, province_id);
create unique index projects_featured_month_idx on public.projects (featured_month) where featured_month is not null;

-- Datos privados del envío: nunca visibles para el público.
create table public.project_submissions (
  project_id uuid primary key references public.projects (id) on delete cascade,
  email      citext not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name       text,
  role       public.submitter_role not null,
  created_at timestamptz not null default now()
);

create table public.project_likes (
  project_id uuid not null references public.projects (id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (project_id, voter_id)
);

-- ───────────────────────── Problemas sin resolver ─────────────────────────

create table public.problems (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 5 and 120),
  description   text not null check (char_length(description) between 10 and 600),
  province_id   text not null references public.provinces (id),
  city          text,
  tema          text,
  review        public.review_state not null default 'pendiente',
  reject_reason text,
  solved_by     uuid references public.projects (id),   -- cuando ya existe algo, pasa al mapa
  created_at    timestamptz not null default now(),
  published_at  timestamptz
);

create table public.problem_votes (
  problem_id uuid not null references public.problems (id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (problem_id, voter_id)
);

create table public.problem_takers (   -- "Yo lo encaro"
  problem_id uuid not null references public.problems (id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (problem_id, voter_id)
);

-- ───────────────────────── Newsletter ─────────────────────────

create table public.newsletter_subscribers (
  email             citext primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  created_at        timestamptz not null default now(),
  unsubscribed_at   timestamptz
);

-- ───────────────────────── Historial de moderación ─────────────────────────

create table public.moderation_log (
  id         bigint generated always as identity primary key,
  entity     text not null check (entity in ('project', 'problem')),
  entity_id  uuid not null,
  action     text not null,            -- 'publicar', 'rechazar', 'editar', 'volver a pendiente'
  note       text,
  actor      uuid default auth.uid(),
  created_at timestamptz not null default now()
);

create index moderation_log_entity_idx on public.moderation_log (entity, entity_id);

-- ───────────────────────── Triggers ─────────────────────────

create or replace function public.touch_project()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if new.review = 'publicado' and (tg_op = 'INSERT' or old.review is distinct from 'publicado') then
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end $$;

create trigger projects_touch before insert or update on public.projects
for each row execute function public.touch_project();

create or replace function public.touch_problem()
returns trigger language plpgsql as $$
begin
  if new.review = 'publicado' and (tg_op = 'INSERT' or old.review is distinct from 'publicado') then
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end $$;

create trigger problems_touch before insert or update on public.problems
for each row execute function public.touch_problem();

-- ───────────────────────── Vistas públicas ─────────────────────────
-- Lo que lee el sitio y la API. security_invoker = false a propósito: muestran
-- solo filas publicadas y solo columnas públicas, aunque el público no lea las tablas.

create view public.public_projects with (security_invoker = false) as
select p.id, p.slug, p.name, p.province_id, pr.name as province_name, p.place, p.is_national,
       p.tipo, p.tema, p.description, p.url, p.maker, p.logo_url, p.status, p.reviewed_on,
       p.repo_url, p.open_data, p.help_wanted, p.featured_month, p.published_at,
       (select count(*) from public.project_likes l where l.project_id = p.id)::int as likes
from public.projects p
left join public.provinces pr on pr.id = p.province_id
where p.review = 'publicado';

create view public.public_problems with (security_invoker = false) as
select pb.id, pb.title, pb.description, pb.province_id, pr.name as province_name, pb.city, pb.tema,
       pb.solved_by, pb.published_at,
       (select count(*) from public.problem_votes v where v.problem_id = pb.id)::int as votes,
       (select count(*) from public.problem_takers t where t.problem_id = pb.id)::int as takers
from public.problems pb
join public.provinces pr on pr.id = pb.province_id
where pb.review = 'publicado';

create view public.province_counts with (security_invoker = false) as
select pr.id, pr.name, count(p.id)::int as projects
from public.provinces pr
left join public.projects p on p.province_id = pr.id and p.review = 'publicado'
group by pr.id, pr.name;

-- Cola para el panel (solo admins, por RLS de las tablas de abajo).
create view public.moderation_queue with (security_invoker = true) as
select 'project'::text as entity, p.id, p.name as title, p.description, p.province_id, p.place as city,
       p.created_at, s.email, s.name as submitter_name, s.role
from public.projects p
left join public.project_submissions s on s.project_id = p.id
where p.review = 'pendiente'
union all
select 'problem', pb.id, pb.title, pb.description, pb.province_id, pb.city, pb.created_at, null, null, null
from public.problems pb
where pb.review = 'pendiente';

-- ───────────────────────── Funciones públicas (RPC) ─────────────────────────

create or replace function public.slugify(t text)
returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(
           lower(translate(t, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunaeiouun')),
           '[^a-z0-9]+', '-', 'g'))
$$;

create or replace function public.submit_project(
  p_name text, p_url text, p_description text, p_province_id text, p_place text,
  p_tema text, p_tipo public.project_type, p_status public.project_status,
  p_help_wanted text[], p_open_data boolean, p_repo_url text,
  p_email text, p_role public.submitter_role, p_submitter_name text default null
) returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_id uuid;
  v_slug text := public.slugify(p_name);
  v_national boolean := p_province_id is null;
begin
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_description), '') = '' then
    raise exception 'Faltan el nombre o la descripción';
  end if;
  if char_length(p_description) > 160 then
    raise exception 'La descripción tiene que tener hasta 160 caracteres';
  end if;
  if p_status = 'Sin revisar' then
    raise exception 'Estado inválido';
  end if;
  -- Slug único aunque se repita el nombre.
  if exists (select 1 from public.projects where slug = v_slug) then
    v_slug := v_slug || '-' || substr(gen_random_uuid()::text, 1, 6);
  end if;

  insert into public.projects (slug, name, url, description, province_id, place, is_national,
                               tema, tipo, status, help_wanted, open_data, repo_url, maker, review)
  values (v_slug, trim(p_name), nullif(trim(p_url), ''), trim(p_description), p_province_id,
          case when v_national then 'Alcance nacional' else nullif(trim(p_place), '') end,
          v_national, p_tema, p_tipo, p_status, coalesce(p_help_wanted, '{}'),
          coalesce(p_open_data, false), nullif(trim(p_repo_url), ''), null, 'pendiente')
  returning id into v_id;

  insert into public.project_submissions (project_id, email, name, role)
  values (v_id, lower(trim(p_email)), nullif(trim(p_submitter_name), ''), p_role);

  return v_id;
end $$;

create or replace function public.submit_problem(
  p_title text, p_description text, p_province_id text, p_city text
) returns uuid
language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  insert into public.problems (title, description, province_id, city, review)
  values (trim(p_title), trim(p_description), p_province_id, nullif(trim(p_city), ''), 'pendiente')
  returning id into v_id;
  return v_id;
end $$;

-- Devuelven el estado nuevo (true = quedó marcado) para que el botón se actualice.
create or replace function public.toggle_project_like(p_project_id uuid, p_voter_id uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.projects where id = p_project_id and review = 'publicado') then
    raise exception 'Proyecto no encontrado';
  end if;
  delete from public.project_likes where project_id = p_project_id and voter_id = p_voter_id;
  if found then return false; end if;
  insert into public.project_likes (project_id, voter_id) values (p_project_id, p_voter_id);
  return true;
end $$;

create or replace function public.toggle_problem_vote(p_problem_id uuid, p_voter_id uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.problems where id = p_problem_id and review = 'publicado') then
    raise exception 'Problema no encontrado';
  end if;
  delete from public.problem_votes where problem_id = p_problem_id and voter_id = p_voter_id;
  if found then return false; end if;
  insert into public.problem_votes (problem_id, voter_id) values (p_problem_id, p_voter_id);
  return true;
end $$;

create or replace function public.toggle_problem_taker(p_problem_id uuid, p_voter_id uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.problems where id = p_problem_id and review = 'publicado') then
    raise exception 'Problema no encontrado';
  end if;
  delete from public.problem_takers where problem_id = p_problem_id and voter_id = p_voter_id;
  if found then return false; end if;
  insert into public.problem_takers (problem_id, voter_id) values (p_problem_id, p_voter_id);
  return true;
end $$;

create or replace function public.subscribe_newsletter(p_email text)
returns void
language sql security definer set search_path = public
as $$
  insert into public.newsletter_subscribers (email) values (lower(trim(p_email)))
  on conflict (email) do update set unsubscribed_at = null
$$;

create or replace function public.unsubscribe_newsletter(p_token uuid)
returns void
language sql security definer set search_path = public
as $$
  update public.newsletter_subscribers set unsubscribed_at = now() where unsubscribe_token = p_token
$$;

-- ───────────────────────── Funciones de moderación (solo admins) ─────────────────────────

create or replace function public.moderate(
  p_entity text, p_id uuid, p_action public.review_state, p_note text default null
) returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Solo admins'; end if;
  if p_action = 'rechazado' and coalesce(trim(p_note), '') = '' then
    raise exception 'Contá por qué se rechaza';
  end if;

  if p_entity = 'project' then
    update public.projects
       set review = p_action,
           reject_reason = case when p_action = 'rechazado' then p_note end
     where id = p_id;
  elsif p_entity = 'problem' then
    update public.problems
       set review = p_action,
           reject_reason = case when p_action = 'rechazado' then p_note end
     where id = p_id;
  else
    raise exception 'Entidad inválida';
  end if;
  if not found then raise exception 'No existe'; end if;

  insert into public.moderation_log (entity, entity_id, action, note)
  values (p_entity,
          p_id,
          case p_action when 'publicado' then 'publicar' when 'rechazado' then 'rechazar' else 'volver a pendiente' end,
          p_note);
end $$;

-- ───────────────────────── Seguridad (RLS) ─────────────────────────

alter table public.admins                 enable row level security;
alter table public.provinces              enable row level security;
alter table public.open_data_portals      enable row level security;
alter table public.projects               enable row level security;
alter table public.project_submissions    enable row level security;
alter table public.project_likes          enable row level security;
alter table public.problems               enable row level security;
alter table public.problem_votes          enable row level security;
alter table public.problem_takers         enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.moderation_log         enable row level security;

-- Lectura pública solo de catálogos. Todo lo demás se lee por las vistas.
create policy "provincias: lectura pública" on public.provinces for select using (true);
create policy "portales: lectura pública"   on public.open_data_portals for select using (true);

-- Admins: todo.
create policy "admins: todo" on public.admins                 for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.provinces              for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.open_data_portals      for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.projects               for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.project_submissions    for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.project_likes          for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.problems               for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.problem_votes          for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.problem_takers         for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: todo" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());
create policy "admins: lectura" on public.moderation_log      for select using (public.is_admin());

-- Permisos: el público solo lee vistas y llama RPCs.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.provinces, public.open_data_portals to anon, authenticated;
grant select on public.public_projects, public.public_problems, public.province_counts to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;  -- filtrado por RLS: solo admins
grant usage, select on all sequences in schema public to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.submit_project, public.submit_problem,
                          public.toggle_project_like, public.toggle_problem_vote, public.toggle_problem_taker,
                          public.subscribe_newsletter, public.unsubscribe_newsletter
  to anon, authenticated;
grant execute on function public.moderate, public.is_admin to authenticated;
