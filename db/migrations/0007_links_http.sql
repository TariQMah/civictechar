-- Los links de los proyectos solo pueden ser http:// o https:// (nada de javascript:, data:, etc.).
-- Si alguien escribe "miproyecto.ar" sin protocolo, se guarda como "https://miproyecto.ar".

create or replace function normalize_url(t text) returns text
language plpgsql immutable
as $$
declare
  v text := nullif(trim(t), '');
begin
  if v is null or v ~* '^https?://' then
    return v;
  end if;
  -- Otro protocolo (javascript:, data:, mailto:…). Sin punto antes de los dos puntos,
  -- así "miproyecto.ar:8080" no cuenta como protocolo.
  if v ~* '^[a-z][a-z0-9+-]*:' then
    raise exception 'El link tiene que empezar con http:// o https://';
  end if;
  return 'https://' || v;
end $$;

-- Lo que ya está en la base: se completa el https:// y se borra lo que tenga otro protocolo.
update projects set url = case
    when url ~* '^[a-z][a-z0-9+-]*:' and url !~* '^https?://' then null
    else normalize_url(url) end
  where url is not null and url !~* '^https?://[^[:space:]/]+';
update projects set repo_url = case
    when repo_url ~* '^[a-z][a-z0-9+-]*:' and repo_url !~* '^https?://' then null
    else normalize_url(repo_url) end
  where repo_url is not null and repo_url !~* '^https?://[^[:space:]/]+';
update projects set logo_url = null
  where logo_url is not null and logo_url !~* '^https?://[^[:space:]/]+';

alter table projects
  add constraint projects_url_http check (url ~* '^https?://[^[:space:]/]+'),
  add constraint projects_repo_url_http check (repo_url ~* '^https?://[^[:space:]/]+'),
  add constraint projects_logo_url_http check (logo_url ~* '^https?://[^[:space:]/]+');

-- Igual que en 0001_init.sql, pero los links pasan por normalize_url.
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
  values (v_slug, trim(p_name), normalize_url(p_url), trim(p_description), p_province_id,
          case when v_national then 'Alcance nacional' else nullif(trim(p_place), '') end,
          v_national, p_tema, p_tipo, p_status, coalesce(p_help_wanted, '{}'),
          coalesce(p_open_data, false), normalize_url(p_repo_url), null, 'pendiente')
  returning id into v_id;

  insert into project_submissions (project_id, email, name, role)
  values (v_id, lower(trim(p_email)), nullif(trim(p_submitter_name), ''), p_role);

  return v_id;
end $$;
