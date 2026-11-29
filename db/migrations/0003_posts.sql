-- Posts de redes con #civictech que se muestran en la home.
-- Se eligen a mano desde /admin/posts: nada entra solo.
create table posts (
  id          uuid primary key default gen_random_uuid(),
  url         text not null unique,
  author_name text not null,
  handle      text,
  body        text not null,
  posted_on   date,
  visible     boolean not null default true,
  created_at  timestamptz not null default now()
);

create index posts_visible_idx on posts (visible, posted_on desc);
