-- Idioma en el que la persona usó el sitio, para escribirle en ese idioma
-- (aviso de publicación o rechazo, bienvenida del newsletter).
alter table project_submissions
  add column lang text not null default 'es' check (lang in ('es', 'en'));

alter table newsletter_subscribers
  add column lang text not null default 'es' check (lang in ('es', 'en'));
