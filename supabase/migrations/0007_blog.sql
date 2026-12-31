-- Blog : articles (texte + photos + signature) éditables depuis l'admin, et commentaires
-- publics avec réponses (un seul niveau d'imbrication via parent_id).
create table if not exists blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  content text not null default '',
  images jsonb not null default '[]',
  author text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references blog_posts(id) on delete cascade,
  parent_id uuid references blog_comments(id) on delete cascade,
  author_name text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists blog_comments_post_id_idx on blog_comments(post_id);

create trigger blog_posts_set_updated_at before update on blog_posts
  for each row execute function set_updated_at();
