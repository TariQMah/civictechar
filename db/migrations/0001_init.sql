-- civictech.ar — esquema inicial (Postgres 15+, pensado para Neon)
-- Se aplica con `npm run db:migrate`.
--
-- Idea general:
--   * Todo lo que manda la gente entra como 'pendiente' y solo se ve cuando un admin lo publica.
--   * Lo público se lee por vistas (solo filas publicadas, solo columnas públicas).
--   * Lo público se escribe por funciones que validan y fuerzan el estado 'pendiente'.
--   * Los emails viven en tablas aparte que las vistas nunca exponen.
--   * Votos y "Me sirvió" se cuentan por un voter_id anónimo (uuid guardado en el navegador, ct_votos).
--   * El panel usa login por link mágico: tokens de un solo uso y sesiones, guardados como hash.

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ───────────────────────── Tipos ─────────────────────────

create type project_type as enum
  ('Vecinos', 'Emprendimiento', 'ONG', 'Universidad', 'Ciencia ciudadana', 'Gobierno', 'Espacio político');

create type project_status as enum
  ('Activo', 'Prototipo', 'Pausado', 'Archivado', 'Sin revisar');

create type review_state as enum
  ('pendiente', 'publicado', 'rechazado');

create type submitter_role as enum
  ('autor', 'conocido');

-- ───────────────────────── Admins y sesiones ─────────────────────────

create table admins (
  email      citext primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name       text not null,
  created_at timestamptz not null default now()
);

create table login_tokens (
  token_hash text primary key,              -- sha256 del token que viaja en el mail
  email      citext not null references admins (email) on delete cascade,
  expires_at timestamptz not null,
  used_at    timestamptz
);

create table sessions (
  id_hash    text primary key,              -- sha256 del valor de la cookie
  email      citext not null references admins (email) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index sessions_expires_idx on sessions (expires_at);

-- ───────────────────────── Provincias ─────────────────────────

create table provinces (
  id   text primary key,                    -- 'santa-fe', 'caba', …
  name text not null unique
);

create table open_data_portals (
  id          bigint generated always as identity primary key,
  province_id text not null references provinces (id),
  name        text not null,
  url         text
);

-- ───────────────────────── Proyectos ─────────────────────────

create table projects (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name            text not null check (char_length(name) between 2 and 80),
  province_id     text references provinces (id),   -- null = alcance nacional sin sede
  place           text,                             -- ciudad, o 'Alcance nacional'
  is_national     boolean not null default false,
  tipo            project_type,
  tema            text,
  description     text check (char_length(description) <= 280),
  url             text,
  maker           text,                             -- quién lo hace (texto público)
  logo_url        text,
  status          project_status not null default 'Sin revisar',
  reviewed_on     date,                             -- cuándo se chequeó el estado a mano
  repo_url        text,
  open_data       boolean not null default false,
  help_wanted     text[] not null default '{}'
    check (help_wanted <@ array['Programación','Diseño','Datos','Difusión','Testeo','Financiamiento']),
  featured_month  date,                             -- "Proyecto del mes" (primer día del mes)
  link_checked_at timestamptz,                      -- último chequeo automático del link
  link_failures   int not null default 0,           -- fallas seguidas; a las 3 pasa a 'Pausado'
  review          review_state not null default 'pendiente',
  reject_reason   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  published_at    timestamptz,
  check (province_id is not null or is_national)
);

create index projects_public_idx on projects (review, province_id);
create unique index projects_featured_month_idx on projects (featured_month) where featured_month is not null;

-- Datos privados del envío: nunca salen por las vistas públicas.
create table project_submissions (
  project_id uuid primary key references projects (id) on delete cascade,
  email      citext not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name       text,
  role       submitter_role not null,
  notified_at timestamptz,                          -- cuándo le avisamos que se publicó o rechazó
  created_at timestamptz not null default now()
);

create table project_likes (
  project_id uuid not null references projects (id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (project_id, voter_id)
);

-- ───────────────────────── Problemas sin resolver ─────────────────────────

create table problems (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 5 and 120),
  description   text not null check (char_length(description) between 10 and 600),
  province_id   text not null references provinces (id),
  city          text,
  tema          text,
  review        review_state not null default 'pendiente',
  reject_reason text,
  solved_by     uuid references projects (id),     -- cuando ya existe algo, pasa al mapa
  created_at    timestamptz not null default now(),
  published_at  timestamptz
);

create table problem_votes (
  problem_id uuid not null references problems (id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (problem_id, voter_id)
);

create table problem_takers (   -- "Yo lo encaro"
  problem_id uuid not null references problems (id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (problem_id, voter_id)
);

-- ───────────────────────── Newsletter ─────────────────────────

create table newsletter_subscribers (
  email             citext primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  created_at        timestamptz not null default now(),
  unsubscribed_at   timestamptz
);

-- ───────────────────────── Historial de moderación ─────────────────────────

create table moderation_log (
  id         bigint generated always as identity primary key,
  entity     text not null check (entity in ('project', 'problem')),
  entity_id  uuid not null,
  action     text not null,            -- 'publicar', 'rechazar'
  note       text,
  actor      citext,                   -- email del admin
  created_at timestamptz not null default now()
);

create index moderation_log_entity_idx on moderation_log (entity, entity_id);

-- ───────────────────────── Triggers ─────────────────────────

create or replace function touch_project()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if new.review = 'publicado' and (tg_op = 'INSERT' or old.review is distinct from 'publicado') then
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end $$;

create trigger projects_touch before insert or update on projects
for each row execute function touch_project();

create or replace function touch_problem()
returns trigger language plpgsql as $$
begin
  if new.review = 'publicado' and (tg_op = 'INSERT' or old.review is distinct from 'publicado') then
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end $$;

create trigger problems_touch before insert or update on problems
for each row execute function touch_problem();

-- ───────────────────────── Vistas públicas ─────────────────────────

create view public_projects as
select p.id, p.slug, p.name, p.province_id, pr.name as province_name, p.place, p.is_national,
       p.tipo, p.tema, p.description, p.url, p.maker, p.logo_url, p.status, p.reviewed_on,
       p.repo_url, p.open_data, p.help_wanted, p.featured_month, p.published_at,
       (select count(*) from project_likes l where l.project_id = p.id)::int as likes
from projects p
left join provinces pr on pr.id = p.province_id
where p.review = 'publicado';

create view public_problems as
select pb.id, pb.title, pb.description, pb.province_id, pr.name as province_name, pb.city, pb.tema,
       pb.solved_by, pb.published_at,
       (select count(*) from problem_votes v where v.problem_id = pb.id)::int as votes,
       (select count(*) from problem_takers t where t.problem_id = pb.id)::int as takers
from problems pb
join provinces pr on pr.id = pb.province_id
where pb.review = 'publicado';

-- ───────────────────────── Funciones públicas ─────────────────────────

create or replace function slugify(t text)
returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(
           lower(translate(t, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunaeiouun')),
           '[^a-z0-9]+', '-', 'g'))
$$;

create or replace function submit_project(
  p_name text, p_url text, p_description text, p_province_id text, p_place text,
  p_tema text, p_tipo project_type, p_status project_status,
  p_help_wanted text[], p_open_data boolean, p_repo_url text,
  p_email text, p_role submitter_role, p_submitter_name text default null
) returns uuid
language plpgsql
as $$
declare
  v_id uuid;
  v_slug text := slugify(p_name);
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
  if v_slug = '' then
    v_slug := 'proyecto';
  end if;
  -- Slug único aunque se repita el nombre.
  if exists (select 1 from projects where slug = v_slug) then
    v_slug := v_slug || '-' || substr(gen_random_uuid()::text, 1, 6);
  end if;

  insert into projects (slug, name, url, description, province_id, place, is_national,
                        tema, tipo, status, help_wanted, open_data, repo_url, maker, review)
  values (v_slug, trim(p_name), nullif(trim(p_url), ''), trim(p_description), p_province_id,
          case when v_national then 'Alcance nacional' else nullif(trim(p_place), '') end,
          v_national, p_tema, p_tipo, p_status, coalesce(p_help_wanted, '{}'),
          coalesce(p_open_data, false), nullif(trim(p_repo_url), ''), null, 'pendiente')
  returning id into v_id;

  insert into project_submissions (project_id, email, name, role)
  values (v_id, lower(trim(p_email)), nullif(trim(p_submitter_name), ''), p_role);

  return v_id;
end $$;

create or replace function submit_problem(
  p_title text, p_description text, p_province_id text, p_city text
) returns uuid
language plpgsql
as $$
declare v_id uuid;
begin
  insert into problems (title, description, province_id, city, review)
  values (trim(p_title), trim(p_description), p_province_id, nullif(trim(p_city), ''), 'pendiente')
  returning id into v_id;
  return v_id;
end $$;

-- Devuelven el estado nuevo (true = quedó marcado) para que el botón se actualice.
create or replace function toggle_project_like(p_project_id uuid, p_voter_id uuid)
returns boolean
language plpgsql
as $$
begin
  if not exists (select 1 from projects where id = p_project_id and review = 'publicado') then
    raise exception 'Proyecto no encontrado';
  end if;
  delete from project_likes where project_id = p_project_id and voter_id = p_voter_id;
  if found then return false; end if;
  insert into project_likes (project_id, voter_id) values (p_project_id, p_voter_id);
  return true;
end $$;

create or replace function toggle_problem_vote(p_problem_id uuid, p_voter_id uuid)
returns boolean
language plpgsql
as $$
begin
  if not exists (select 1 from problems where id = p_problem_id and review = 'publicado') then
    raise exception 'Problema no encontrado';
  end if;
  delete from problem_votes where problem_id = p_problem_id and voter_id = p_voter_id;
  if found then return false; end if;
  insert into problem_votes (problem_id, voter_id) values (p_problem_id, p_voter_id);
  return true;
end $$;

create or replace function toggle_problem_taker(p_problem_id uuid, p_voter_id uuid)
returns boolean
language plpgsql
as $$
begin
  if not exists (select 1 from problems where id = p_problem_id and review = 'publicado') then
    raise exception 'Problema no encontrado';
  end if;
  delete from problem_takers where problem_id = p_problem_id and voter_id = p_voter_id;
  if found then return false; end if;
  insert into problem_takers (problem_id, voter_id) values (p_problem_id, p_voter_id);
  return true;
end $$;

-- Devuelve el token de baja, para mandarlo en el mail de bienvenida.
create or replace function subscribe_newsletter(p_email text)
returns uuid
language sql
as $$
  insert into newsletter_subscribers (email) values (lower(trim(p_email)))
  on conflict (email) do update set unsubscribed_at = null
  returning unsubscribe_token
$$;

create or replace function unsubscribe_newsletter(p_token uuid)
returns boolean
language plpgsql
as $$
begin
  update newsletter_subscribers set unsubscribed_at = now()
   where unsubscribe_token = p_token and unsubscribed_at is null;
  return found;
end $$;

-- ───────────────────────── Moderación ─────────────────────────
-- Quien llama tiene que ser admin: lo chequea la app con la sesión antes de llamar.

create or replace function moderate(
  p_entity text, p_id uuid, p_action review_state, p_note text, p_actor text
) returns void
language plpgsql
as $$
begin
  if p_action = 'rechazado' and coalesce(trim(p_note), '') = '' then
    raise exception 'Contá por qué se rechaza';
  end if;

  if p_entity = 'project' then
    update projects
       set review = p_action,
           reject_reason = case when p_action = 'rechazado' then p_note end
     where id = p_id;
  elsif p_entity = 'problem' then
    update problems
       set review = p_action,
           reject_reason = case when p_action = 'rechazado' then p_note end
     where id = p_id;
  else
    raise exception 'Entidad inválida';
  end if;
  if not found then raise exception 'No existe'; end if;

  insert into moderation_log (entity, entity_id, action, note, actor)
  values (p_entity, p_id,
          case p_action when 'publicado' then 'publicar' when 'rechazado' then 'rechazar' else 'volver a pendiente' end,
          p_note, p_actor);
end $$;
